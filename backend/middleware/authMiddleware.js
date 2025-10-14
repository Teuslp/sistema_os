const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');

const protect = asyncHandler(async (req, res, next) => {
    let token;

    // O token vem no cabeçalho da requisição no formato "Bearer TOKEN"
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // 1. Extrai apenas o token da string "Bearer ..."
            token = req.headers.authorization.split(' ')[1];

            // 2. Verifica se o token é válido usando nosso segredo
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // 3. Se for válido, busca o usuário no banco pelo ID que está no token
            //    e anexa o usuário ao objeto 'req' para que possamos usá-lo nos controllers
            //    O '-password' remove a senha do objeto que será retornado
            req.user = await User.findById(decoded.id).select('-password');

            // 4. Deixa a requisição continuar para o próximo passo (o controller)
            next();
        } catch (error) {
            console.error(error);
            res.status(401); // Não autorizado
            throw new Error('Não autorizado, token falhou');
        }
    }

    if (!token) {
        res.status(401);
        throw new Error('Não autorizado, nenhum token encontrado');
    }
});

const isAprovador = (req, res, next) => {
    // Este middleware deve rodar DEPOIS do 'protect', 
    // então já teremos o req.user disponível.
    if (req.user && req.user.role === 'aprovador') {
        next();
    } else {
        res.status(403); // Forbidden (Proibido)
        throw new Error('Acesso negado. Apenas aprovadores podem realizar esta ação.');
    }
};

module.exports = { protect, isAprovador };
