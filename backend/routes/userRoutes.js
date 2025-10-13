const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/userController');

// Quando uma requisição POST chegar em /api/users/register, chame a função registerUser
router.post('/register', registerUser);

// Quando uma requisição POST chegar em /api/users/login, chame a função loginUser
router.post('/login', loginUser);

const { protect } = require('../middleware/authMiddleware');

router.get('/me', protect, (req, res) => {
    res.json(req.user); // Retorna os dados do usuário que o middleware 'protect' encontrou
});

module.exports = router;