const asyncHandler = require('express-async-handler');
const OS = require('../models/osModel');
const User = require('../models/userModel');
const Notification = require('../models/notificationModel'); // <-- 1. IMPORTAÇÃO ADICIONADA
const axios = require('axios');

// =============================================================
// createOS (Função existente, sem alterações)
// =============================================================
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

    const osData = {
        title, type, description, category, costCenter,
        estimatedValue, urgency, observation,
        solicitante: req.user._id
    };

    if (req.file) {
        osData.fileUrl = req.file.path;
        osData.cloudinary_id = req.file.filename;
    }

    let statusInicial;
    let usersToNotify = [];
    let notificationMessage = '';
    let link = ''; // Link será definido após a criação da OS

    if (type.includes('[Ciência]')) { 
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
        link = `/os/${os._id}`; // Define o link usando o ID da OS criada
        const uniqueUsersToNotify = [...new Map(usersToNotify.map(item => [item['id'], item])).values()];
        
        const notifications = uniqueUsersToNotify.map(userToNotify => ({
            user: userToNotify._id,
            message: notificationMessage,
            link: link
        }));
        
        if (notifications.length > 0) {
            await Notification.insertMany(notifications);
        }
    }

    res.status(201).json(os);
});

// =============================================================
// getOSs (Função existente, sem alterações)
// =============================================================
const getOSs = asyncHandler(async (req, res) => {
    if (req.user.role === 'solicitante') {
        const osList = await OS.find({ solicitante: req.user._id })
            .populate('solicitante', 'name email sector')
            .sort({ createdAt: -1 });
        return res.status(200).json(osList); 
    }

    if (req.user.role === 'aprovador' || req.user.role === 'admin') {
        const pendingApproval = await OS.find({ status: 'Pendente', type: { $not: /\[Ciência\]/ } })
            .populate('solicitante', 'name email sector')
            .sort({ createdAt: -1 });
        const pendingAcknowledgement = await OS.find({ status: 'Aguardando Ciência' })
            .populate('solicitante', 'name email sector')
            .sort({ createdAt: -1 });
            
        return res.status(200).json({
            pendingApproval,
            pendingAcknowledgement,
        });
    }
    
    res.status(200).json([]);
});

// =============================================================
// updateOSStatus (COM A NOVA LÓGICA DE NOTIFICAÇÃO)
// =============================================================
const updateOSStatus = asyncHandler(async (req, res) => {
    const { status, rejectionReason } = req.body;
    const osId = req.params.id;
    const os = await OS.findById(osId);

    if (!os) {
        res.status(404); throw new Error('OS não encontrada');
    }

    // Impede a alteração de status de OS de Ciência por esta rota
    if (os.type.includes('[Ciência]')) {
        res.status(400);
        throw new Error('OS de Ciência não pode ser aprovada ou reprovada, apenas confirmada.');
    }

    os.status = status;
    os.aprovador = req.user._id;

    if (status === 'Reprovada') {
        if (!rejectionReason) {
            res.status(400); throw new Error('Justificativa é obrigatória para reprovação.');
        }
        os.rejectionReason = rejectionReason;
    }

    const updatedOS = await os.save();

    // --- 2. LÓGICA DE NOTIFICAÇÃO ADICIONADA ---
    try {
        let notificationMessage = '';
        if (status === 'Aprovada') {
            notificationMessage = `Sua OS "${updatedOS.title}" foi Aprovada.`;
        } else if (status === 'Reprovada') {
            notificationMessage = `Sua OS "${updatedOS.title}" foi Reprovada.`;
        }
        
        if (notificationMessage) {
            await Notification.create({
                user: updatedOS.solicitante, // ID do solicitante original
                message: notificationMessage,
                link: `/os/${updatedOS._id}` // Link para a página de detalhes
            });
        }
    } catch (notificationError) {
        // Se a notificação falhar, apenas registre no console,
        // mas não impeça a resposta de sucesso da OS.
        console.error("Falha ao criar notificação de status:", notificationError);
    }
    // --- FIM DA LÓGICA DE NOTIFICAÇÃO ---

    res.status(200).json(updatedOS);
});


// =============================================================
// Funções restantes (sem alterações)
// =============================================================

const getOSById = asyncHandler(async (req, res) => { 
    const os = await OS.findById(req.params.id)
        .populate('solicitante', 'name email sector')
        .populate('aprovador', 'name email');

    if (os) {
        res.json(os);
    } else {
        res.status(404);
        throw new Error('OS não encontrada');
    }
});

const proxyOsFile = asyncHandler(async (req, res) => { 
    try {
        const { url: fileUrl } = req.query;
        if (!fileUrl) {
            return res.status(400).send('URL do arquivo é obrigatória.');
        }
        
        const response = await axios({
            method: 'GET',
            url: fileUrl,
            responseType: 'stream',
        });
        
        response.data.pipe(res);

    } catch (error) {
        console.error('Erro no proxy do arquivo:', error);
        res.status(500).send('Erro ao buscar o arquivo.');
    }
});

const getHistoryOSs = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;
    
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

const getOSStats = asyncHandler(async (req, res) => { 
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const pendingCount = await OS.countDocuments({ 
        status: 'Pendente', 
        type: { $not: /\[Ciência\]/ } 
    });

    const approvedLast30Days = await OS.countDocuments({
        status: 'Aprovada',
        updatedAt: { $gte: thirtyDaysAgo },
    });

    const reprovedLast30Days = await OS.countDocuments({
        status: 'Reprovada',
        updatedAt: { $gte: thirtyDaysAgo },
    });

    res.status(200).json({
        pendingCount,
        approvedLast30Days,
        reprovedLast30Days
    });
});

const acknowledgeOS = asyncHandler(async (req, res) => {
    const osId = req.params.id;
    const os = await OS.findById(osId);

    if (!os) {
        res.status(404);
        throw new Error('OS não encontrada.');
    }

    if (os.status !== 'Aguardando Ciência' || !os.type.includes('[Ciência]')) {
        res.status(400);
        throw new Error('Esta OS não está aguardando ciência ou não é do tipo Ciência.');
    }

    os.status = 'Finalizada';
    os.aprovador = req.user._id;
    
    const updatedOS = await os.save();
    
    // --- LÓGICA DE NOTIFICAÇÃO (PARA O SOLICITANTE) PODE SER ADICIONADA AQUI TAMBÉM ---
    try {
         await Notification.create({
            user: updatedOS.solicitante, // Notifica o solicitante original
            message: `Sua OS de ciência "${updatedOS.title}" foi confirmada.`,
            link: `/os/${updatedOS._id}`
        });
    } catch (notificationError) {
         console.error("Falha ao criar notificação de ciência:", notificationError);
    }
    // --- FIM DA LÓGICA ---

    res.status(200).json(updatedOS);
});

module.exports = {
    createOS, getOSs, updateOSStatus, getOSById, proxyOsFile, getHistoryOSs, getOSStats,
    acknowledgeOS
};