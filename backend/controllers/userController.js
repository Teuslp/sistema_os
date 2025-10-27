const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const sendEmail = require('../config/emailService');
const { generateSixDigitCode } = require('../utils/generateCode');

// =============================================================
// --- FUNÇÃO DE REGISTRO ORIGINAL (Via Postman/Script) ---
// =============================================================
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  // Verifica usuário e senha
  if (user && (await user.matchPassword(password))) {

    // --- LÓGICA 2FA ---
    // Verifica se é admin e se 2FA está habilitado
    if (user.role === 'admin' && user.isTwoFactorEnabled) {
      console.log(`Login 2FA iniciado para: ${user.email}`);
      // 1. Gerar Código e Expiração
      const code = generateSixDigitCode();
      const expires = new Date(Date.now() + 10 * 60 * 1000); // Código expira em 10 minutos

      // 2. Salvar Código e Expiração no Usuário
      user.twoFactorCode = code; // Salva o código puro (ou hasheado se preferir mais segurança)
      user.twoFactorCodeExpires = expires;
      await user.save();

      // 3. Enviar Código por Email
      const emailSubject = 'Seu Código de Verificação 2FA - Sistema OS';
      const emailText = `Seu código de verificação para o Sistema OS é: ${code}\nEste código expira em 10 minutos.`;
      const emailHtml = `<p>Seu código de verificação para o Sistema OS é: <strong>${code}</strong></p><p>Este código expira em 10 minutos.</p>`;

      // Envia o email (sem await para não bloquear a resposta)
      sendEmail(user.email, emailSubject, emailText, emailHtml);
      console.log(`Código 2FA enviado para: ${user.email}`);

      // 4. Gerar Token Temporário (5 minutos de validade)
      const generateTempToken = (id) => {
        return jwt.sign({ id, needs2FA: true }, process.env.JWT_SECRET, { expiresIn: '5m' });
      };

      // 5. Responder indicando que 2FA é necessário
      return res.json({
        twoFactorRequired: true,
        tempToken: generateTempToken(user._id),
        message: 'Código de verificação enviado para seu e-mail.' // Mensagem para o frontend
      });
    }
    // --- FIM LÓGICA 2FA ---

    // Se não for admin com 2FA, proceder com login normal:
    const generateToken = (id) => {
      return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    };

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      sector: user.sector,
      position: user.position,
      token: generateToken(user._id),
    });

  } else {
    // Falha na autenticação (senha errada ou usuário não existe)
    res.status(401);
    throw new Error('Email ou senha inválidos');
  }
});

// =============================================================
// --- NOVA FUNÇÃO PARA VERIFICAR CÓDIGO 2FA DO LOGIN ---
// =============================================================
// @desc    Verifica o código 2FA enviado por email durante o login
// @route   POST /api/users/2fa/verify-login
// @access  Public (mas requer token temporário)
const verifyLogin2FAByEmail = asyncHandler(async (req, res) => {
  const { email, code, tempToken } = req.body;

  if (!tempToken || !code || !email) {
    res.status(400);
    throw new Error('Email, token temporário e código são obrigatórios.');
  }

  let decoded;
  try {
    decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    if (!decoded.id || !decoded.needs2FA) throw new Error('Token inválido ou não destinado para 2FA.');
  } catch (error) {
    res.status(401);
    throw new Error('Token temporário inválido ou expirado.');
  }

  const user = await User.findById(decoded.id);
  if (!user || user.email !== email || user.twoFactorCode !== String(code) || user.twoFactorCodeExpires < Date.now()) {
    res.status(401);
    throw new Error('Código de verificação inválido ou expirado.');
  }

  // Limpa código 2FA e expiração
  user.twoFactorCode = undefined;
  user.twoFactorCodeExpires = undefined;
  await user.save();

  const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    sector: user.sector,
    position: user.position,
    token: generateToken(user._id),
  });
});


// =============================================================
// --- FUNÇÕES DE ADMINISTRAÇÃO ---
// =============================================================

const adminRegisterUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, sector, position } = req.body;

  if (!name || !email || !password || !role || !sector) {
    res.status(400);
    throw new Error('Por favor, preencha todos os campos obrigatórios: nome, email, senha, role e sector');
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('Usuário com este email já existe');
  }

  try {
    const user = await User.create({
      name, email, password, role, sector, position,
    });

    res.status(201).json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, sector: user.sector, position: user.position,
      createdAt: user.createdAt,
    });
  } catch (error) {
    res.status(400);
    throw new Error(error.message || 'Dados de usuário inválidos');
  }
});

// @desc    Admin obtém todos os usuários
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password').sort({ name: 1 });
  res.status(200).json(users);
});

// @desc    Admin obtém um usuário por ID
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error('ID de usuário inválido');
  }
  const user = await User.findById(req.params.id).select('-password');
  if (user) {
    res.status(200).json(user);
  } else {
    res.status(404);
    throw new Error('Usuário não encontrado');
  }
});

// @desc    Admin atualiza um usuário
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error('ID de usuário inválido');
  }
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('Usuário não encontrado');
  }

  const { name, email, role, sector, position } = req.body;

  if (email && email !== user.email) {
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      res.status(400);
      throw new Error('Este email já está em uso por outro usuário');
    }
    user.email = email;
  }

  user.name = name || user.name;
  user.role = role || user.role;
  user.sector = sector || user.sector;
  user.position = position !== undefined ? position : user.position;

  try {
    const updatedUser = await user.save();
    res.status(200).json({
      _id: updatedUser._id, name: updatedUser.name, email: updatedUser.email,
      role: updatedUser.role, sector: updatedUser.sector, position: updatedUser.position,
      createdAt: updatedUser.createdAt, updatedAt: updatedUser.updatedAt,
    });
  } catch (error) {
    res.status(400);
    throw new Error(error.message || 'Erro ao atualizar usuário');
  }
});

// @desc    Admin deleta um usuário
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error('ID de usuário inválido');
  }
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('Usuário não encontrado');
  }

  // Optional: Add checks to prevent self-deletion or deleting other admins

  try {
    await User.deleteOne({ _id: req.params.id });
    res.status(200).json({ message: 'Usuário removido com sucesso' });
  } catch (error) {
    res.status(500);
    throw new Error('Erro ao remover usuário');
  }
});

// =============================================================
// --- ROTA /me ---
// =============================================================

// @desc    Obtém o perfil do usuário logado
// @route   GET /api/users/me
// @access  Private
const getCurrentUserProfile = asyncHandler(async (req, res) => {
  // req.user já vem populado pelo middleware 'protect'
  if (req.user) {
    // Retorna o objeto user sem a senha
    res.status(200).json({
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      sector: req.user.sector,
      position: req.user.position,
      createdAt: req.user.createdAt,
      updatedAt: req.user.updatedAt,
    });
  } else {
    res.status(404);
    throw new Error('Usuário não encontrado');
  }
});


// =============================================================
// --- EXPORTS ---
// =============================================================
// Exporta todas as funções, incluindo as originais e as novas
module.exports = {
  loginUser,
  verifyLogin2FAByEmail,
  adminRegisterUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getCurrentUserProfile
};