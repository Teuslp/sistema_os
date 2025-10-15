const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } 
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

module.exports = { protect, isAprovador };