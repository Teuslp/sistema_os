// Importa as bibliotecas
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db'); 
const userRoutes = require('./routes/userRoutes');
const osRoutes = require('./routes/osRoutes');

// Carrega as variáveis de ambiente do arquivo .env
dotenv.config();

// Conecta ao banco de dados
connectDB();

// Inicializa o aplicativo Express
const app = express();

// Middlewares essenciais
app.use(cors()); 
app.use(express.json()); 
app.use('/api/users', userRoutes);
app.use('/api/os', osRoutes);

// Rota de teste inicial
app.get('/', (req, res) => {
  res.send('API do Sistema de OS está rodando!');
});

// Define a porta a partir das variáveis de ambiente ou usa 5000 como padrão
const PORT = process.env.PORT || 5000;

// Inicia o servidor
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));