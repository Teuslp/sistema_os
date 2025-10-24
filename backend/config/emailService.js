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

// Configuração do transporte Nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: 587, // STARTTLS
  secure: false, // false para STARTTLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false, // evita erro de certificado no Windows
  },
  connectionTimeout: 5000,
  greetingTimeout: 5000,
  socketTimeout: 5000,
});

// Função para enviar e-mail
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM, // Ex: '"Sistema OS CAMESO" <setor.cameso.ti@gmail.com>'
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
