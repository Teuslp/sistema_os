const asyncHandler = require('express-async-handler');
const OS = require('../models/osModel');
const User = require('../models/userModel');
const Notification = require('../models/notificationModel');
const axios = require('axios');

const createOS = asyncHandler(async (req, res) => {
    // Extrai todos os campos possíveis do corpo da requisição
    const { 
        title, 
        type, 
        description, 
        category, 
        costCenter, 
        estimatedValue, 
        urgency, 
        observation 
    } = req.body;

    // Validações básicas
    if (!title || !type || !description) {
        res.status(400);
        throw new Error('Título, Tipo e Descrição são obrigatórios.');
    }
    
    // Verifica campos obrigatórios condicionais
    const requiresCostFields = !type.includes('[Ciência]');
    if (requiresCostFields && (!costCenter || !estimatedValue)) {
         res.status(400);
         throw new Error('Centro de Custo e Valor Estimado são obrigatórios para OS com custo.');
    }

    // Prepara os dados para salvar no banco
    const osData = {
        title, type, description, category, costCenter,
        estimatedValue, urgency, observation, solicitante: req.user._id,
    };

    // Adiciona dados do arquivo se ele foi enviado
    if (req.file) {
        osData.fileUrl = req.file.path; // Assume que o middleware já ajustou para eager/pdf se necessário
        osData.cloudinary_id = req.file.filename;
    }

    // LÓGICA CONDICIONAL DE STATUS E NOTIFICAÇÃO
    let statusInicial;
    let usersToNotify = [];
    let notificationMessage = '';

    if (type.includes('[Ciência]')) { 
        statusInicial = 'Finalizada'; 
        // Busca Admins E Aprovadores para notificar
        const admins = await User.find({ role: 'admin' });
        const approvers = await User.find({ role: 'aprovador' });
        usersToNotify = [...admins, ...approvers]; // Combina as duas listas
        notificationMessage = `Nova OS (${type}) "${title}" registrada por ${req.user.name} para ciência.`;

    } else { 
        statusInicial = 'Pendente'; 
        usersToNotify = await User.find({ role: 'aprovador' });
        notificationMessage = `Nova OS (${type}) "${title}" criada por ${req.user.name} aguarda sua aprovação.`;
    }

    osData.status = statusInicial; // Define o status no objeto de dados

    // Cria a OS no banco de dados
    const os = await OS.create(osData);

    // Cria as notificações se a OS foi criada e há usuários para notificar
    if (os && usersToNotify.length > 0) {
        const uniqueUsersToNotify = [...new Map(usersToNotify.map(item => [item['id'], item])).values()];
        
        uniqueUsersToNotify.forEach(async (userToNotify) => {
            try {
                await Notification.create({
                    user: userToNotify._id,
                    message: notificationMessage,
                    link: `/os/${os._id}`,
                });
            } catch (notificationError) {
                console.error(`Erro ao criar notificação para ${userToNotify.email}:`, notificationError);
            }
        });
    }

    res.status(201).json(os);
});

const getOSs = asyncHandler(async (req, res) => {
    let query;
    if (req.user.role === 'aprovador') {
        // Aprovador agora só vê OS Pendentes que NÃO são do tipo Ciência
        query = { status: 'Pendente', type: { $not: /\[Ciência\]/ } }; 
    } else {
        query = { solicitante: req.user._id };
    }
    const osList = await OS.find(query).populate('solicitante', 'name email').sort({ createdAt: -1 });
    res.status(200).json(osList);
});

const updateOSStatus = asyncHandler(async (req, res) => {
    const { status, rejectionReason } = req.body;
    const osId = req.params.id;
    if (!status || (status === 'Reprovada' && !rejectionReason)) {
        res.status(400);
        throw new Error('Status é obrigatório e uma justificativa é necessária para reprovação.');
    }
    const os = await OS.findById(osId);
    if (!os) {
        res.status(404);
        throw new Error('OS não encontrada.');
    }
    // Adiciona uma verificação para garantir que OS do tipo Ciência não sejam atualizadas por aqui
    if (os.type.includes('[Ciência]')) {
        res.status(400);
        throw new Error('OS do tipo Ciência não podem ser aprovadas ou reprovadas.');
    }
    os.status = status;
    os.rejectionReason = rejectionReason || '';
    os.aprovador = req.user._id;
    const updatedOS = await os.save();
    if (updatedOS) {
        // Notifica apenas o solicitante sobre a mudança de status (Aprovação/Reprovação)
        await Notification.create({
            user: os.solicitante,
            message: `Sua OS "${os.title}" foi ${status.toLowerCase()}.`,
            link: `/os/${os._id}`,
        });
    }
    res.status(200).json(updatedOS);
});

const getOSById = asyncHandler(async (req, res) => {
    const os = await OS.findById(req.params.id).populate('solicitante', 'name email sector'); // Adicionado sector ao populate
    if (!os) {
        res.status(404);
        throw new Error('OS não encontrada');
    }
    // A lógica de permissão do solicitante permanece
    if (req.user.role === 'solicitante' && os.solicitante._id.toString() !== req.user.id) {
        res.status(401);
        throw new Error('Não autorizado a ver esta OS');
    }
    res.status(200).json(os);
});

const proxyOsFile = asyncHandler(async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) {
            res.status(400);
            throw new Error('URL do arquivo não fornecida');
        }
        const response = await axios({ method: 'GET', url: url, responseType: 'stream' });
        // Repassa o Content-Type original
        res.setHeader('Content-Type', response.headers['content-type']); 
        response.data.pipe(res);
    } catch (error) {
        console.error('Erro no proxy do arquivo:', error.response?.status, error.response?.statusText); // Log mais detalhado
        res.status(500).send('Não foi possível buscar o arquivo.');
    }
});

const getHistoryOSs = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;
    const query = { status: { $in: ['Aprovada', 'Reprovada', 'Finalizada'] } }; 
    const totalItems = await OS.countDocuments(query);
    const historyList = await OS.find(query)
        .populate('solicitante', 'name email sector') // Adicionado sector
        .populate('aprovador', 'name email')
        .sort({ updatedAt: -1 })
        .limit(limit)
        .skip(skip);
    res.status(200).json({ historyList, currentPage: page, totalPages: Math.ceil(totalItems / limit) });
});

const getOSStats = asyncHandler(async (req, res) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    try {
        const stats = await OS.aggregate([
            {
                $facet: {
                    "pendingCount": [{ $match: { status: 'Pendente', type: { $not: /\[Ciência\]/ } } }, { $count: 'total' }], 
                    "approvedLast30Days": [{ $match: { status: 'Aprovada', updatedAt: { $gte: thirtyDaysAgo } } }, { $count: 'total' }],
                    "reprovedLast30Days": [{ $match: { status: 'Reprovada', updatedAt: { $gte: thirtyDaysAgo } } }, { $count: 'total' }]
                }
            }
        ]);
        const responseStats = {
            pendingCount: stats[0].pendingCount[0] ? stats[0].pendingCount[0].total : 0,
            approvedLast30Days: stats[0].approvedLast30Days[0] ? stats[0].approvedLast30Days[0].total : 0,
            reprovedLast30Days: stats[0].reprovedLast30Days[0] ? stats[0].reprovedLast30Days[0].total : 0,
        };
        res.status(200).json(responseStats);
    } catch (error) {
        res.status(500);
        throw new Error('Não foi possível calcular as estatísticas.');
    }
});

module.exports = {
    createOS,
    getOSs,
    updateOSStatus,
    getOSById,
    proxyOsFile,
    getHistoryOSs,
    getOSStats,
};