const asyncHandler = require('express-async-handler');
const OS = require('../models/osModel');
const User = require('../models/userModel');
const Notification = require('../models/notificationModel');
const axios = require('axios');

const createOS = asyncHandler(async (req, res) => {
    const { title, observation } = req.body;
    if (!title || !req.file) {
        res.status(400);
        throw new Error('Título e arquivo são obrigatórios.');
    }
    const fileUrl = req.file.eager && req.file.eager[0] ? req.file.eager[0].secure_url : req.file.path;
    const os = await OS.create({
        title,
        fileUrl: fileUrl,
        cloudinary_id: req.file.filename,
        solicitante: req.user._id,
        observation: observation,
    });
    if (os) {
        const approvers = await User.find({ role: 'aprovador' });
        approvers.forEach(async (approver) => {
            await Notification.create({
                user: approver._id,
                message: `Nova OS "${os.title}" criada por ${req.user.name} está aguardando aprovação.`,
                link: `/os/${os._id}`,
            });
        });
    }

    res.status(201).json(os);
});

const getOSs = asyncHandler(async (req, res) => {
    let query;
    if (req.user.role === 'aprovador') {
        query = { status: 'Pendente' };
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
    os.status = status;
    os.rejectionReason = rejectionReason || '';
    os.aprovador = req.user._id;
    const updatedOS = await os.save();
    if (updatedOS) {
        await Notification.create({
            user: os.solicitante,
            message: `Sua OS "${os.title}" foi ${status.toLowerCase()}.`,
            link: `/os/${os._id}`,
        });
    }

    res.status(200).json(updatedOS);
});

const getOSById = asyncHandler(async (req, res) => {
    const os = await OS.findById(req.params.id).populate('solicitante', 'name email');
    if (!os) {
        res.status(404);
        throw new Error('OS não encontrada');
    }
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
        res.setHeader('Content-Type', 'application/pdf');
        response.data.pipe(res);
    } catch (error) {
        console.error('Erro no proxy do arquivo:', error);
        res.status(500).send('Não foi possível buscar o arquivo.');
    }
});

const getHistoryOSs = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1; // Pega o número da página da URL, padrão é 1
    const limit = 10; // Define quantos itens por página
    const skip = (page - 1) * limit; // Calcula quantos documentos pular

    const query = { status: { $in: ['Aprovada', 'Reprovada'] } };

    // Faz duas chamadas ao banco: uma para contar o total e outra para buscar os itens da página
    const totalItems = await OS.countDocuments(query);
    const historyList = await OS.find(query)
        .populate('solicitante', 'name email')
        .populate('aprovador', 'name email')
        .sort({ updatedAt: -1 })
        .limit(limit)
        .skip(skip);

    // Retorna um objeto com os dados e as informações de paginação
    res.status(200).json({
        historyList,
        currentPage: page,
        totalPages: Math.ceil(totalItems / limit),
    });
});

// =============================================================
// NOVA FUNÇÃO PARA AS ESTATÍSTICAS (KPIs)
// =============================================================
const getOSStats = asyncHandler(async (req, res) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    try {
        const stats = await OS.aggregate([
            {
                $facet: {
                    "pendingCount": [{ $match: { status: 'Pendente' } }, { $count: 'total' }],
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