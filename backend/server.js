const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const osRoutes = require('./routes/osRoutes');
const { errorHandler } = require('./middleware/errorMiddleware'); 

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// === ROTAS DA API ===
app.use('/api/users', userRoutes);
app.use('/api/os', osRoutes);

// =========================================================================
// 2. ADICIONE O MIDDLEWARE DE ERRO AQUI. DEVE SER O ÚLTIMO MIDDLEWARE.
// =========================================================================
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));