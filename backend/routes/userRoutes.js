const express = require('express');
const router = express.Router();
const {
    loginUser,
    verifyLogin2FAByEmail, // <-- Importa a nova função
    adminRegisterUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    getCurrentUserProfile
} = require('../controllers/userController');
const { protect, isAdmin } = require('../middleware/authMiddleware');
const rateLimit = require('express-rate-limit'); // <-- Importar rateLimit

// --- ROTAS PÚBLICAS ---
router.post('/login', loginUser); // O rate limiter é aplicado no server.js
// router.post('/register', registerUser); // Comentado/Removido

// ==============================================
// --- NOVA ROTA PÚBLICA PARA VERIFICAÇÃO 2FA ---
// ==============================================
// Aplicar um rate limiter específico para esta rota também é importante!
const twoFactorVerifyLimiter = rateLimit({
	windowMs: 10 * 60 * 1000, // Janela de 10 minutos
	max: 7, // Limita cada IP a 7 tentativas de verificação por janela
	message: { message: 'Muitas tentativas de verificação, tente novamente após 10 minutos' },
	standardHeaders: true, legacyHeaders: false,
});

router.post('/2fa/verify-login', twoFactorVerifyLimiter, verifyLogin2FAByEmail);
// ==============================================
// --- FIM DA NOVA ROTA ---
// ==============================================


// --- ROTA PROTEGIDA (/me) ---
router.get('/me', protect, getCurrentUserProfile);

// --- ROTAS DE ADMINISTRAÇÃO (Protegidas por protect e isAdmin) ---
router.route('/')
    .get(protect, isAdmin, getAllUsers);
router.route('/admin-register')
    .post(protect, isAdmin, adminRegisterUser);
router.route('/:id')
    .get(protect, isAdmin, getUserById)
    .put(protect, isAdmin, updateUser)
    .delete(protect, isAdmin, deleteUser);

module.exports = router;