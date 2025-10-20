const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  // 1. Tenta pegar o token do cabeçalho de autorização
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } 
  // 2. SE NÃO ENCONTRAR, tenta pegar o token de um parâmetro da URL
  else if (req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    res.status(401);
    throw new Error('Não autorizado, nenhum token encontrado');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (error) {
    console.error(error);
    res.status(401);
    throw new Error('Não autorizado, token falhou');
  }
});

const isAprovador = (req, res, next) => {
    if (req.user && req.user.role === 'aprovador') {
        next();
    } else {
        res.status(403);
        throw new Error('Acesso negado. Apenas aprovadores podem realizar esta ação.');
    }
};

// Middleware isAdmin (necessário para futuras rotas admin, mas seguro incluir agora)
const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403);
        throw new Error('Acesso negado. Apenas administradores podem realizar esta ação.');
    }
};

module.exports = { protect, isAprovador, isAdmin }; // Exporta isAdmin também