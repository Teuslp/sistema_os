const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// Função auxiliar para gerar o Token JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d', // O token expira em 30 dias
  });
};

/**
 * @desc    Registrar um novo usuário
 * @route   POST /api/users/register
 * @access  Público
 */
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  // 1. Validação: Verifica se todos os campos foram enviados
  if (!name || !email || !password || !role) {
    res.status(400);
    throw new Error('Por favor, preencha todos os campos');
  }

  // 2. Verifica se o usuário já existe no banco de dados
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('Usuário com este email já existe');
  }

  // 3. Cria o novo usuário no banco de dados
  // A senha será criptografada automaticamente pelo middleware do nosso userModel
  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  // 4. Se o usuário foi criado com sucesso, retorna os dados e o token
  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Dados de usuário inválidos');
  }
});

/**
 * @desc    Autenticar (fazer login) um usuário
 * @route   POST /api/users/login
 * @access  Público
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // 1. Encontra o usuário pelo email
  const user = await User.findOne({ email });

  // 2. Se o usuário existir, compara a senha enviada com a senha criptografada no banco
  if (user && (await bcrypt.compare(password, user.password))) {
    // 3. Se a senha estiver correta, retorna os dados do usuário e um novo token
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(401); // 401 Unauthorized
    throw new Error('Email ou senha inválidos');
  }
});

module.exports = {
  registerUser,
  loginUser,
};