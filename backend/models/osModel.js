const mongoose = require('mongoose');

const osSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Por favor, adicione um título'],
  },
  status: {
    type: String,
    enum: ['Pendente', 'Aprovada', 'Reprovada', 'Arquivada'],
    default: 'Pendente',
  },
  // O link para o arquivo salvo no Cloudinary
  fileUrl: {
    type: String,
    required: true,
  },
  observation: {
    type: String,
  },

  solicitante: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  // O ID do arquivo no Cloudinary, para podermos deletá-lo depois
  cloudinary_id: {
    type: String,
    required: true,
  },
  // Referência a quem criou a OS
  solicitante: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User', // Isso cria a conexão com o nosso modelo de Usuário
  },
  // Referência a quem analisou a OS
  aprovador: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  rejectionReason: {
    type: String,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('OS', osSchema);