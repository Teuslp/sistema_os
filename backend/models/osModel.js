const mongoose = require('mongoose');

// Objeto de custos do template OSI [cite: 13-16]
const costsSchema = new mongoose.Schema({
  dailyRate: { type: Number, default: 0 },
  fuel: { type: Number, default: 0 },
  food: { type: Number, default: 0 },
  others: { type: Number, default: 0 },
  othersDescription: { type: String, trim: true },
}, { _id: false }); // _id: false para não criar subdocumento com ID

const osSchema = new mongoose.Schema({
  // --- Campos Principais ---
  title: {
    type: String,
    required: [true, 'O título é obrigatório'],
    trim: true,
  },
  status: {
    type: String,
    // 'Pendente' removido, 'Pendente Financeiro' adicionado
    enum: ['Pendente Financeiro', 'Aprovada', 'Reprovada', 'Arquivada', 'Finalizada', 'Aguardando Ciência'], 
    required: true,
  },
  type: {
    type: String,
    // Adicionado o novo tipo "OSI"
    enum: [
      'Serviço com Custo', // Este tipo será obsoleto, mas mantido por segurança
      'Compra de Material', // Este tipo será obsoleto, mas mantido por segurança
      'Comunicado Interno [Ciência]', 
      'Solicitação de Acesso [Ciência]',
      'OSI - Ordem de Serviço Interna' // Novo tipo que ativa o template
    ], 
    required: [true, 'O tipo da OS é obrigatório'],
  },
  description: { // "Descreva o serviço solicitado" [cite: 9]
    type: String,
    required: [true, 'A descrição detalhada é obrigatória'],
    trim: true,
  },

  generalObservations: { 
    type: String, 
    trim: true,
  },

  // --- Campos NOVOS do Template OSI ---
  osNumber: { // "Nº" [cite: 2]
    type: String,
    trim: true,
    unique: true,
    sparse: true // Permite valores nulos não serem únicos (para OSs de Ciência)
  },
  executor: { // "Profissional Responsável" [cite: 5-6]
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  expectedExecutionDate: { // "Data prevista para execução" [cite: 6]
    type: Date,
  },
  serviceType: { // "Descrição do Serviço" (Checkboxes) [cite: 8]
    type: String,
    enum: ['Documentação', 'Treinamento', 'Palestra', 'Visita Técnica', 'Outro'],
  },
  serviceTypeOther: { // "Outro:" [cite: 8]
    type: String,
    trim: true,
  },
  hasCost: { // "Custos Envolvidos" (Checkbox) [cite: 12]
    type: Boolean,
    default: false,
  },
  costs: { // "Custos Envolvidos" (Detalhes) [cite: 13-16]
    type: costsSchema,
    default: () => ({}),
  },

  fileUrl: {
    type: String, 
  },
  cloudinary_id: {
    type: String, 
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
  timestamps: true,
});

osSchema.index({ status: 1 });
osSchema.index({ solicitante: 1 });
osSchema.index({ type: 1 });

module.exports = mongoose.model('OS', osSchema);