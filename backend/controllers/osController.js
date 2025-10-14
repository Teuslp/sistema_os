const asyncHandler = require('express-async-handler');
const OS = require('../models/osModel');
const User = require('../models/userModel');

/**
 * @desc    Criar uma nova OS
 * @route   POST /api/os
 * @access  Privado (apenas usuários logados)
 */
const createOS = asyncHandler(async (req, res) => {
  const { title } = req.body;

  if (!title) {
    res.status(400);
    throw new Error('O título é obrigatório.');
  }

  if (!req.file) {
    res.status(400);
    throw new Error('O arquivo da OS é obrigatório.');
  }

  const os = await OS.create({
    title,
    fileUrl: req.file.path, // URL segura fornecida pelo Cloudinary
    cloudinary_id: req.file.filename, // ID do arquivo no Cloudinary
    solicitante: req.user._id, // O ID do usuário logado, fornecido pelo middleware 'protect'
  });

  res.status(201).json(os);
});

/**
 * @desc    Listar OSs
 * @route   GET /api/os
 * @access  Privado
 */
const getOSs = asyncHandler(async (req, res) => {
  let osList;

  // Se o usuário for 'aprovador', ele vê todas as OSs pendentes de todos.
  if (req.user.role === 'aprovador') {
    // Usamos .populate para trazer os dados do solicitante em vez de apenas o ID.
    osList = await OS.find({ status: 'Pendente' }).populate('solicitante', 'name email');
  } else {
    // Se for 'solicitante', ele vê apenas as suas próprias OSs.
    osList = await OS.find({ solicitante: req.user._id }).populate('solicitante', 'name email');
  }

  res.status(200).json(osList);
});

/**
 * @desc    Atualizar o status de uma OS
 * @route   PUT /api/os/:id/status
 * @access  Privado (apenas Aprovadores)
 */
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
  
  // Atualiza os campos
  os.status = status;
  os.rejectionReason = rejectionReason || ''; // Se não houver, salva vazio
  os.aprovador = req.user._id;

  const updatedOS = await os.save();
  res.status(200).json(updatedOS);
});

module.exports = {
  createOS,
  getOSs,
  updateOSStatus,
};