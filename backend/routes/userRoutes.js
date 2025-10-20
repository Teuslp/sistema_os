const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware'); // Mantém a importação


router.use((req, res, next) => {
    console.log(`Requisição recebida em userRoutes: ${req.method} ${req.originalUrl}`);
    next(); 
});

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, (req, res) => { res.json(req.user); });

module.exports = router;