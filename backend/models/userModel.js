const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Por favor, adicione um nome'],
  },
  email: {
    type: String,
    required: [true, 'Por favor, adicione um email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Por favor, adicione um email válido',
    ],
  },
  password: {
    type: String,
    required: [true, 'Por favor, adicione uma senha'],
  },
  role: {
    type: String,
    enum: ['solicitante', 'aprovador'], // O papel só pode ser um desses dois valores
    required: true,
  },
}, {
  timestamps: true, // Cria os campos createdAt e updatedAt automaticamente
});

// Middleware para criptografar a senha ANTES de salvar o usuário no DB
userSchema.pre('save', async function (next) {
  // Só executa se a senha foi modificada (ou é nova)
  if (!this.isModified('password')) {
    return next();
  }

  // Gera o "salt" para fortalecer a criptografia
  const salt = await bcrypt.genSalt(10);
  // Criptografa a senha do usuário com o salt
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

module.exports = mongoose.model('User', userSchema);