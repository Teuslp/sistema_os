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
  position: {
    type: String,
    required: false, 
    trim: true,
  }
}, {
  timestamps: true, 
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);