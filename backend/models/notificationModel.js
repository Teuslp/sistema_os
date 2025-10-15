const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  // O usuário que irá receber a notificação (o destinatário)
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Cria a conexão com o nosso modelo de Usuário
    required: true,
  },
  // A mensagem que será exibida
  message: {
    type: String,
    required: true,
  },
  // O link para onde o usuário será redirecionado ao clicar
  link: {
    type: String,
    required: true,
  },
  // Para sabermos se a notificação já foi lida ou não
  isRead: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true, // Adiciona os campos createdAt e updatedAt automaticamente
});

module.exports = mongoose.model('Notification', notificationSchema);