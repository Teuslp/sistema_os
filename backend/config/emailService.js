// emailService.js
require('dotenv').config();
const nodemailer = require('nodemailer');

// Forçar IPv4 e evitar problemas de TLS no Windows
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
process.env.NODE_OPTIONS = '--dns-result-order=ipv4first';

// Debug opcional para garantir que as variáveis estão carregadas
console.log('=== DEBUG EMAIL ENV ===');
console.log({
  EMAIL_HOST: process.env.EMAIL_HOST,
  EMAIL_PORT: process.env.EMAIL_PORT,
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASS: process.env.EMAIL_PASS ? '***OK***' : 'NÃO ENCONTRADA',
  EMAIL_FROM: process.env.EMAIL_FROM
});
console.log('========================');

// ===============================================
// --- CORREÇÃO: LEITURA DINÂMICA DA PORTA ---
// ===============================================
// Lê a porta do .env. Converte para número. O padrão é 587 se não for definido.
const port = parseInt(process.env.EMAIL_PORT, 10) || 587; 

// A porta 465 (SSL) requer secure: true. As outras (587, 2525) usam STARTTLS (secure: false).
const secure = (port === 465);
// ===============================================

// Configuração do transporte Nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: port, // <-- CORRIGIDO
  secure: secure, // <-- CORRIGIDO
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  // Aumentando o timeout para 10s, pois 5s pode ser curto para o Render
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000,
});

// Função para enviar e-mail (sem alterações)
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
      html,
    });

    console.log(`✅ Email enviado com sucesso para ${to}. MessageId: ${info.messageId}`);
  } catch (error) {
    console.error(`❌ Erro ao enviar email para ${to}:`, error);
  }
};

module.exports = sendEmail;