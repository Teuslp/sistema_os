const mongoose = require('mongoose');

const osSchema = new mongoose.Schema({
  // --- Campos Principais ---
  title: {
    type: String,
    required: [true, 'O título é obrigatório'],
    trim: true, // Remove espaços em branco extras
  },
  status: {
    type: String,
    enum: ['Pendente', 'Aprovada', 'Reprovada', 'Arquivada', 'Finalizada'], 
    default: 'Pendente',
  },
  type: {
    type: String,
    // ADICIONE AQUI OS TIPOS REAIS DEFINIDOS NA FASE 0.3
    enum: ['Serviço com Custo', 'Compra de Material', 'Comunicado Interno [Ciência]', 'Solicitação de Acesso [Ciência]'], 
    required: [true, 'O tipo da OS é obrigatório'],
  },
  
  // --- Campos do Template de Exemplo ---
  description: {
    type: String,
    required: [true, 'A descrição detalhada é obrigatória'],
    trim: true,
  },
  category: {
    type: String,
    enum: ['Manutenção Predial', 'Marketing Digital', 'Equipamento TI', 'Benefícios RH', 'Financeiro', 'Outros'], 
    trim: true,
  },
  costCenter: {
    type: String,
    trim: true,
    required: function() { 
      // É obrigatório se o tipo NÃO for um tipo de 'Ciência'
      return !this.type.includes('[Ciência]'); 
    }
  },
  estimatedValue: {
    type: Number,
    required: function() { 
      return !this.type.includes('[Ciência]'); 
    },
    min: [0.01, 'O valor estimado deve ser maior que zero para OS com custo.'],
    default: null, // Para permitir que seja nulo se não for obrigatório
  },
  urgency: {
    type: String,
    enum: ['Baixa', 'Média', 'Alta'],
    default: 'Média',
  },

  // --- Campos Adicionais ---
  observation: {
    type: String, 
    trim: true,
  },
  fileUrl: {
    type: String, // Opcional
  },
  cloudinary_id: {
    type: String, // Opcional
  },
  
  // --- Referências ---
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

}, {
  timestamps: true, // Adiciona createdAt e updatedAt
});

// Adiciona um índice no campo 'status' para otimizar buscas (útil para dashboards)
osSchema.index({ status: 1 });
osSchema.index({ solicitante: 1 });
osSchema.index({ type: 1 });

module.exports = mongoose.model('OS', osSchema);