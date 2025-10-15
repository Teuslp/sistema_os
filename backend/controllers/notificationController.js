const asyncHandler = require('express-async-handler');
const Notification = require('../models/notificationModel');

/**
 * @desc    Buscar as notificações não lidas do usuário
 * @route   GET /api/notifications
 * @access  Privado
 */
const getNotifications = asyncHandler(async (req, res) => {
  // Busca todas as notificações para o usuário logado (req.user._id vem do middleware 'protect')
  // que ainda não foram lidas (isRead: false).
  // Ordena pelas mais recentes.
  const notifications = await Notification.find({ user: req.user._id, isRead: false })
    .sort({ createdAt: -1 });

  res.status(200).json(notifications);
});


/**
 * @desc    Marcar todas as notificações do usuário como lidas
 * @route   PUT /api/notifications/mark-as-read
 * @access  Privado
 */
const markNotificationsAsRead = asyncHandler(async (req, res) => {
  // Atualiza todos os documentos de notificação que pertencem ao usuário logado
  // e que ainda não foram lidos, alterando o campo 'isRead' para 'true'.
  await Notification.updateMany(
    { user: req.user._id, isRead: false },
    { isRead: true }
  );

  res.status(200).json({ message: 'Todas as notificações foram marcadas como lidas.' });
});


module.exports = {
  getNotifications,
  markNotificationsAsRead,
};