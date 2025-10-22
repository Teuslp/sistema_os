const nodemailer = require('nodemailer');

// 1. Configura o "Transportador" (lê as variáveis do .env)
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_PORT == 465, // true para 465, false para outros
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Função para enviar o email
 * @param {string} to - O destinatário (ex: "solicitante@email.com")
 * @param {string} subject - O assunto do email
 * @param {string} text - O corpo do email em texto puro
 * @param {string} html - O corpo do email em HTML
 */
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM, // Ex: '"Sistema OS" <no-reply@sistemaos.com>'
      to: to,
      subject: subject,
      text: text,
      html: html,
    });

    console.log(`Email enviado com sucesso para ${to}. MessageId: ${info.messageId}`);
  } catch (error) {
    console.error(`Erro ao enviar email para ${to}:`, error);
    // Não lançamos o erro para não travar a aplicação principal
  }
};

module.exports = sendEmail;