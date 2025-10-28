// Forçando deploy 123

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const osRoutes = require('./routes/osRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const { errorHandler } = require('./middleware/errorMiddleware');
const cleanupJob = require('./jobs/cleanupJob');

// Carregar variáveis do .env
dotenv.config({ path: __dirname + '/.env' });

// Verificação automática das variáveis obrigatórias
const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET',
  'EMAILJS_SERVICE_ID',
  'EMAILJS_PRIVATE_KEY',
  'EMAILJS_PUBLIC_KEY',
  'EMAILJS_TEMPLATE_ID_2FA',
  'EMAILJS_TEMPLATE_ID_NOTIFICATION'
];

const missingVars = requiredEnvVars.filter(v => !process.env[v]);
if (missingVars.length > 0) {
  console.error('❌ ERRO: Variáveis de ambiente ausentes:', missingVars.join(', '));
  process.exit(1);
}

connectDB();

const app = express();
app.set('trust proxy', 1);

// --- Configuração do CORS ---
const whiteList = [
  'http://localhost:5173',
  'https://sistema-os-kappa.vercel.app'
];
const corsOptions = {
  origin: function (origin, callback) {
    if (whiteList.indexOf(origin) !== -1 || !origin) {
      callback(null, true);
    } else {
      console.error('CORS Bloqueado para:', origin);
      callback(new Error('Não permitido pelo CORS'));
    }
  }
};
app.use(cors(corsOptions));

app.use(express.json());

// --- RATE LIMITER PARA LOGIN ---
const loginLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 10,
  message: {
    message: 'Muitas tentativas de login a partir deste IP, por favor, tente novamente após 1 hora'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/users/login', loginLimiter);

// --- Definição das rotas principais ---
app.use('/api/users', userRoutes);
app.use('/api/os', osRoutes);
app.use('/api/notifications', notificationRoutes);

// --- Middleware de erro ---
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  cleanupJob.start();
  console.log('Rotina de limpeza de arquivos agendada.');
});
