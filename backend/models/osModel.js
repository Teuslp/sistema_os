const mongoose = require('mongoose');

const osSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'O título é obrigatório'],
  },
  status: {
    type: String,
    enum: ['Pendente', 'Aprovada', 'Reprovada', 'Arquivada', 'Finalizada'], 
    default: 'Pendente',
  },
  fileUrl: {
    type: String, 
  },
  cloudinary_id: {
    type: String, 
  },
  type: {
    type: String,
    enum: ['Serviço com Custo', 'Compra de Material', 'Comunicado Interno [Ciência]', 'Solicitação de Acesso [Ciência]'], 
    required: [true, 'O tipo da OS é obrigatório'],
  },
  observation: {
    type: String, 
  },
  solicitante: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  aprovador: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  rejectionReason: {
    type: String,
  },

  description: {
    type: String,
    required: [true, 'A descrição detalhada é obrigatória'],
  },
  category: {
    type: String,
    enum: ['Manutenção Predial', 'Marketing Digital', 'Equipamento TI', 'Benefícios RH', 'Financeiro', 'Outros'], 
  },
  costCenter: {
    type: String,
    required: function() { 
      return this.type === 'Serviço com Custo' || this.type === 'Compra de Material'; 
    }
  },
  estimatedValue: {
    type: Number,
    required: function() { 
      return this.type === 'Serviço com Custo' || this.type === 'Compra de Material'; 
    },
    min: [0.01, 'O valor estimado deve ser maior que zero para OS com custo.']
  },
  urgency: {
    type: String,
    enum: ['Baixa', 'Média', 'Alta'],
    default: 'Média',
  },

}, {
  timestamps: true,
});

module.exports = mongoose.model('OS', osSchema);