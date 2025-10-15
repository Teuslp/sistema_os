const express = require('express');
const router = express.Router();
const { getNotifications, markNotificationsAsRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

// Rota para buscar as notificações
router.get('/', protect, getNotifications);

// Rota para marcar as notificações como lidas
router.put('/mark-as-read', protect, markNotificationsAsRead);

module.exports = router;