const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const axios = require('axios'); // <-- ADICIONADO: Para chamadas de API
const { generateSixDigitCode } = require('../utils/generateCode');
// const sendEmail = require('../config/emailService'); // <-- REMOVIDO: Não usamos mais Nodemailer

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
      // 1. Gerar Código e Expiração (Sem alteração)
      const code = generateSixDigitCode();
      const expires = new Date(Date.now() + 10 * 60 * 1000);

      // 2. Salvar Código e Expiração no Usuário (Sem alteração)
      user.twoFactorCode = code;
      user.twoFactorCodeExpires = expires;
      await user.save();

      // ===================================================
      // --- INÍCIO: SUBSTITUIÇÃO DO NODEMAILER PELO EMAILJS ---
      // ===================================================

      // 3. Enviar Código por Email (Usando EmailJS)
      const sendEmailJS = async (email, name, code) => {

        // Monta o payload para a API do EmailJS
        const data = {
          service_id: process.env.EMAILJS_SERVICE_ID,
          template_id: process.env.EMAILJS_TEMPLATE_ID_2FA,
          user_id: process.env.EMAILJS_PUBLIC_KEY, 
          accessToken: process.env.EMAILJS_PRIVATE_KEY,
          template_params: {
            'to_email': email,
            'to_name': name,
            'code': code
          }
        };

        try {
          // Faz a chamada de API HTTPS para o EmailJS
          await axios.post('https://api.emailjs.com/api/v1.0/email/send', data, {
            headers: { 'Content-Type': 'application/json' }
          });
          console.log(`Código 2FA (EmailJS) enviado para: ${email}`);
        } catch (error) {
          // Log detalhado do erro
          const errorMsg = error.response ? error.response.data : error.message;
          console.error(`❌ Erro ao enviar email (EmailJS) para ${email}:`, errorMsg);
        }
      };

      // Chama a função de envio do EmailJS (sem await, para não bloquear a resposta)
      sendEmailJS(user.email, user.name, code);

      // ===================================================
      // --- FIM DA SUBSTITUIÇÃO ---
      // ===================================================

      // 4. Gerar Token Temporário (5 minutos de validade) (Sem alteração)
      const generateTempToken = (id) => {
        return jwt.sign({ id, needs2FA: true }, process.env.JWT_SECRET, { expiresIn: '5m' });
      };

      // 5. Responder indicando que 2FA é necessário (Sem alteração)
      return res.json({
        twoFactorRequired: true,
        tempToken: generateTempToken(user._id),
        message: 'Código de verificação enviado para seu e-mail.'
      });
    }
    // --- FIM LÓGICA 2FA ---

    // Se não for admin com 2FA, proceder com login normal: (Sem alteração)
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
    // Falha na autenticação (senha errada ou usuário não existe) (Sem alteração)
    res.status(401);
    throw new Error('Email ou senha inválidos');
  }
});

// =============================================================
// --- NOVA FUNÇÃO PARA VERIFICAR CÓDIGO 2FA DO LOGIN ---
// (Sem alteração)
// =============================================================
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
// (Sem alteração)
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
const getCurrentUserProfile = asyncHandler(async (req, res) => {
  if (req.user) {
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
    res.status(4404);
    throw new Error('Usuário não encontrado');
  }
});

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