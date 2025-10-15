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
    const os = await OS.create({
        title,
        fileUrl: req.file.path,
        cloudinary_id: req.file.filename,
        solicitante: req.user._id,
        observation,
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

// backend/controllers/osController.js

const proxyOsFile = asyncHandler(async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) {
            res.status(400);
            throw new Error('URL do arquivo não fornecida');
        }

        const response = await axios({
            method: 'GET',
            url: url,
            responseType: 'stream',
        });

        // =============================================================
        // CORREÇÃO DEFINITIVA: CONTROLE TOTAL SOBRE A RESPOSTA
        // =============================================================

        // 1. Escrevemos os cabeçalhos que queremos na resposta.
        //    Isso garante que NENHUM outro cabeçalho indesejado seja enviado.
        res.writeHead(200, {
            'Content-Type': response.headers['content-type'],
            'Content-Disposition': 'inline', // A instrução explícita para exibir
        });

        // 2. Conectamos o fluxo de dados manualmente.
        //    'data' -> evento disparado quando um pedaço do arquivo chega do Cloudinary
        response.data.on('data', chunk => {
            res.write(chunk); // Escrevemos esse pedaço na nossa resposta para o navegador
        });

        //    'end' -> evento disparado quando o arquivo foi completamente lido
        response.data.on('end', () => {
            res.end(); // Finalizamos a resposta, informando ao navegador que acabou
        });
        
        //    'error' -> para o caso de haver algum problema no meio do caminho
        response.data.on('error', (err) => {
            console.error('Erro durante o stream do proxy:', err);
            if (!res.headersSent) {
                res.status(500).send('Erro ao processar o arquivo.');
            }
            res.end();
        });

    } catch (error) {
        console.error('Erro no proxy do arquivo:', error.message);
        if (!res.headersSent) {
           res.status(500).send('Não foi possível buscar o arquivo.');
        }
    }
});

const getHistoryOSs = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;
    const query = { status: { $in: ['Aprovada', 'Reprovada'] } };
    const totalItems = await OS.countDocuments(query);
    const historyList = await OS.find(query)
        .populate('solicitante', 'name email')
        .populate('aprovador', 'name email')
        .sort({ updatedAt: -1 })
        .limit(limit)
        .skip(skip);
    res.status(200).json({
        historyList,
        currentPage: page,
        totalPages: Math.ceil(totalItems / limit),
    });
});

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