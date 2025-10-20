const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
const jwt = require('jsonwebtoken'); // Importa JWT para o login

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, sector } = req.body;

  // Linhas de depuração
  console.log('Dados recebidos para registro:', req.body);
  console.log('Valor específico do ROLE recebido:', `'${role}'`); 

  if (!name || !email || !password || !role || !sector) {
    res.status(400);
    throw new Error('Por favor, preencha todos os campos: nome, email, senha, role e sector');
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('Usuário com este email já existe');
  }

  try {
    const user = await User.create({
      name,
      email,
      password,
      role,
      sector,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      sector: user.sector,
    });

  } catch (error) {
    console.error('Erro ao criar usuário (capturado no catch):', error); 
    res.status(400);
    throw new Error(error.message || 'Dados de usuário inválidos'); 
  }
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  
  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    const generateToken = (id) => {
        return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    };

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      sector: user.sector,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Email ou senha inválidos');
  }
});

module.exports = {
  registerUser,
  loginUser,
};