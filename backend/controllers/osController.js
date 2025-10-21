const asyncHandler = require('express-async-handler');
const OS = require('../models/osModel');
const User = require('../models/userModel');
const Notification = require('../models/notificationModel');
const axios = require('axios');

const createOS = asyncHandler(async (req, res) => {
    const { 
        title, type, description, category, costCenter, 
        estimatedValue, urgency, observation 
    } = req.body;

    if (!title || !type || !description) {
        res.status(400); throw new Error('Título, Tipo e Descrição são obrigatórios.');
    }
    
    const requiresCostFields = !type.includes('[Ciência]');
    if (requiresCostFields && (!costCenter || !estimatedValue)) {
         res.status(400); throw new Error('Centro de Custo e Valor Estimado são obrigatórios para OS com custo.');
    }

    const osData = { /* ... (todos os campos do body) ... */ solicitante: req.user._id };
    // Copia os dados do body para osData (forma segura)
    Object.assign(osData, { title, type, description, category, costCenter, estimatedValue, urgency, observation });


    if (req.file) {
        osData.fileUrl = req.file.path;
        osData.cloudinary_id = req.file.filename;
    }

    let statusInicial;
    let usersToNotify = [];
    let notificationMessage = '';

    if (type.includes('[Ciência]')) { 
        // MUDA O STATUS INICIAL AQUI
        statusInicial = 'Aguardando Ciência'; 
        const admins = await User.find({ role: 'admin' });
        const approvers = await User.find({ role: 'aprovador' });
        usersToNotify = [...admins, ...approvers]; 
        notificationMessage = `Nova OS (${type}) "${title}" registrada por ${req.user.name} aguarda ciência.`;

    } else { 
        statusInicial = 'Pendente'; 
        usersToNotify = await User.find({ role: 'aprovador' });
        notificationMessage = `Nova OS (${type}) "${title}" criada por ${req.user.name} aguarda sua aprovação.`;
    }

    osData.status = statusInicial; 

    const os = await OS.create(osData);

    if (os && usersToNotify.length > 0) {
        const uniqueUsersToNotify = [...new Map(usersToNotify.map(item => [item['id'], item])).values()];
        uniqueUsersToNotify.forEach(async (userToNotify) => { /* ... (cria notificação) ... */ });
    }

    res.status(201).json(os);
});

// =============================================================
// getOSs AGORA RETORNA LISTAS SEPARADAS PARA APROVADOR
// =============================================================
const getOSs = asyncHandler(async (req, res) => {
    // Se for solicitante, a lógica é a mesma: busca todas as suas OSs
    if (req.user.role === 'solicitante') {
        const osList = await OS.find({ solicitante: req.user._id })
            .populate('solicitante', 'name email sector')
            .sort({ createdAt: -1 });
        // Retorna no formato antigo para compatibilidade
        return res.status(200).json(osList); 
    }

    // Se for aprovador (ou admin), busca as duas listas
    if (req.user.role === 'aprovador' || req.user.role === 'admin') {
        // Busca OSs Pendentes (que NÃO são Ciência)
        const pendingApproval = await OS.find({ status: 'Pendente', type: { $not: /\[Ciência\]/ } })
            .populate('solicitante', 'name email sector')
            .sort({ createdAt: -1 });

        // Busca OSs Aguardando Ciência
        const pendingAcknowledgement = await OS.find({ status: 'Aguardando Ciência' })
            .populate('solicitante', 'name email sector')
            .sort({ createdAt: -1 });
            
        // Retorna um objeto com as duas listas
        return res.status(200).json({
            pendingApproval,
            pendingAcknowledgement,
        });
    }
    
    // Se não for nenhum dos papéis esperados (caso raro), retorna lista vazia
    res.status(200).json({ pendingApproval: [], pendingAcknowledgement: [] });
});

// (updateOSStatus permanece o mesmo)
const updateOSStatus = asyncHandler(async (req, res) => { /* ...código existente... */ });

// (getOSById permanece o mesmo)
const getOSById = asyncHandler(async (req, res) => { /* ...código existente... */ });

// (proxyOsFile permanece o mesmo)
const proxyOsFile = asyncHandler(async (req, res) => { /* ...código existente... */ });

// (getHistoryOSs precisa incluir o novo status)
const getHistoryOSs = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;
    // INCLUI 'Aguardando Ciência' aqui temporariamente? Não, ele só vai pro histórico depois de finalizado.
    // O status 'Finalizada' já cobre as de Ciência após confirmação.
    const query = { status: { $in: ['Aprovada', 'Reprovada', 'Finalizada', 'Arquivada'] } }; 
    const totalItems = await OS.countDocuments(query);
    const historyList = await OS.find(query)
        .populate('solicitante', 'name email sector')
        .populate('aprovador', 'name email')
        .sort({ updatedAt: -1 })
        .limit(limit)
        .skip(skip);
    res.status(200).json({ historyList, currentPage: page, totalPages: Math.ceil(totalItems / limit) });
});

// (getOSStats permanece o mesmo, já filtrava Ciência)
const getOSStats = asyncHandler(async (req, res) => { /* ...código existente... */ });

// =============================================================
// NOVA FUNÇÃO PARA CONFIRMAR CIÊNCIA
// =============================================================
const acknowledgeOS = asyncHandler(async (req, res) => {
    const osId = req.params.id;
    const os = await OS.findById(osId);

    if (!os) {
        res.status(404);
        throw new Error('OS não encontrada.');
    }

    // Verifica se a OS está no estado correto e é do tipo Ciência
    if (os.status !== 'Aguardando Ciência' || !os.type.includes('[Ciência]')) {
        res.status(400);
        throw new Error('Esta OS não está aguardando ciência ou não é do tipo Ciência.');
    }

    // Atualiza o status e registra quem deu ciência (usando o campo 'aprovador')
    os.status = 'Finalizada';
    os.aprovador = req.user._id; // Registra quem confirmou
    
    const updatedOS = await os.save();

    res.status(200).json(updatedOS);
});

module.exports = {
    createOS, getOSs, updateOSStatus, getOSById, proxyOsFile, getHistoryOSs, getOSStats,
    acknowledgeOS
};