const asyncHandler = require('express-async-handler');
const OS = require('../models/osModel');
const User = require('../models/userModel');
const Notification = require('../models/notificationModel');
const axios = require('axios');

// =============================================================
// createOS (COM A CORREÇÃO)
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

    // --- CORREÇÃO AQUI ---
    // O objeto osData agora é criado com todos os campos do body
    // E o solicitante: req.user._id.
    const osData = {
        title, type, description, category, costCenter,
        estimatedValue, urgency, observation,
        solicitante: req.user._id // A informação do solicitante agora está incluída
    };
    // A linha 'Object.assign' que causava o bug foi removida.
    // --- FIM DA CORREÇÃO ---

    if (req.file) {
        osData.fileUrl = req.file.path;
        osData.cloudinary_id = req.file.filename;
    }

    let statusInicial;
    let usersToNotify = [];
    let notificationMessage = '';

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
        // (Lógica de notificação...)
        const uniqueUsersToNotify = [...new Map(usersToNotify.map(item => [item['id'], item])).values()];
        uniqueUsersToNotify.forEach(async (userToNotify) => {
             await Notification.create({
                user: userToNotify._id,
                os: os._id,
                message: notificationMessage,
             });
        });
    }

    res.status(201).json(os);
});

// =============================================================
// getOSs (COM A CORREÇÃO ANTERIOR)
// =============================================================
const getOSs = asyncHandler(async (req, res) => {
    // Se for solicitante, busca suas OSs
    if (req.user.role === 'solicitante') {
        const osList = await OS.find({ solicitante: req.user._id })
            .populate('solicitante', 'name email sector')
            .sort({ createdAt: -1 });
        return res.status(200).json(osList); 
    }

    // Se for aprovador (ou admin), busca as duas listas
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
    
    // Fallback: Retorna ARRAY VAZIO (corrigido anteriormente)
    res.status(200).json([]);
});

// =============================================================
// Funções Restauradas (Sem bugs)
// =============================================================

const updateOSStatus = asyncHandler(async (req, res) => {
    const { status, rejectionReason } = req.body;
    const osId = req.params.id;
    const os = await OS.findById(osId);

    if (!os) {
        res.status(404); throw new Error('OS não encontrada');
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
    res.status(200).json(updatedOS);
});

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

    res.status(200).json(updatedOS);
});

module.exports = {
    createOS, getOSs, updateOSStatus, getOSById, proxyOsFile, getHistoryOSs, getOSStats,
    acknowledgeOS
};