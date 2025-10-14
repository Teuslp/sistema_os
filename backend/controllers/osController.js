const asyncHandler = require('express-async-handler');
const OS = require('../models/osModel');
const User = require('../models/userModel');
const axios = require('axios');

const createOS = asyncHandler(async (req, res) => {
    const { title } = req.body;

    if (!title || !req.file) {
        res.status(400);
        throw new Error('Título e arquivo são obrigatórios.');
    }

    // Pega a URL da transformação "eager" (a versão em PDF).
    // O Cloudinary a coloca em um array 'eager'. Usamos a primeira posição.
    // Se a transformação falhar por algum motivo, usamos a URL original como um fallback seguro.
    const fileUrl = req.file.eager && req.file.eager[0]
        ? req.file.eager[0].secure_url
        : req.file.path;

    const os = await OS.create({
        title,
        fileUrl: fileUrl, // Salva a URL correta do PDF
        cloudinary_id: req.file.filename,
        solicitante: req.user._id,
    });

    res.status(201).json(os);
});

const getOSs = asyncHandler(async (req, res) => {
    let osList;
    if (req.user.role === 'aprovador') {
        osList = await OS.find({ status: 'Pendente' }).populate('solicitante', 'name email');
    } else {
        osList = await OS.find({ solicitante: req.user._id }).populate('solicitante', 'name email');
    }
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
        const response = await axios({
            method: 'GET',
            url: url,
            responseType: 'stream',
        });
        res.setHeader('Content-Type', 'application/pdf');
        response.data.pipe(res);
    } catch (error) {
        console.error('Erro no proxy do arquivo:', error);
        res.status(500).send('Não foi possível buscar o arquivo.');
    }
});

module.exports = {
    createOS,
    getOSs,
    updateOSStatus,
    getOSById,
    proxyOsFile,
};