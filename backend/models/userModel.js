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
    enum: ['solicitante', 'aprovador', 'admin'],
    required: [true, 'O papel (role) é obrigatório'],
  },
  sector: {
    type: String,
    required: [true, 'O setor é obrigatório'],
  },
  position: { // Campo que adicionamos antes
    type: String,
    required: false,
    trim: true,
  },

  // ==============================================
  // --- CAMPOS ADICIONADOS PARA 2FA POR EMAIL ---
  // ==============================================
  isTwoFactorEnabled: { // Para saber se o 2FA está ativo para este usuário
    type: Boolean,
    default: false,
  },
  twoFactorCode: { // Armazena o código de 6 dígitos temporário
    type: String,
    // Nota: O código é salvo em texto plano. Para mais segurança,
    // considere hashear o código antes de salvar e comparar hashes na verificação.
  },
  twoFactorCodeExpires: { // Armazena a data/hora de expiração do código
    type: Date,
  },
  // ==============================================
  // --- FIM DOS CAMPOS ADICIONADOS ---
  // ==============================================

}, {
  timestamps: true,
});

// Hook pre-save para hashear a senha (sem alterações)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Método para comparar a senha (sem alterações)
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};


module.exports = mongoose.model('User', userSchema);