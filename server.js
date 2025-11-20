const express = require('express');
const bodyParser = require('body-parser');
require('dotenv').config(); // Carrega as variáveis do .env

// 1. IMPORTAR TODAS AS ROTAS
// Rotas de Autenticação e Usuários (Cadastro 1)
const authRoutes = require('./src/routes/authRoutes');
const usuarioRoutes = require('./src/routes/usuarioRoutes');
// Rotas de Pessoas (Cadastro 2)
const pessoaRoutes = require('./src/routes/pessoaRoutes');
// Rotas de Entregas (Cadastro 3)
const entregaRoutes = require('./src/routes/entregaRoutes'); 

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para CORS (essencial para o frontend se conectar)
app.use((req, res, next) => {
    // Permite que qualquer origem (frontend, Vercel, etc.) acesse sua API
    res.header('Access-Control-Allow-Origin', '*'); 
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    next();
});

// Middleware para processar requisições com corpo JSON
app.use(bodyParser.json());

// 2. ASSOCIAR AS ROTAS AOS CAMINHOS DA API

// Autenticação (Login)
app.use('/api/auth', authRoutes);      

// Cadastro 1: Usuários
app.use('/api/usuarios', usuarioRoutes);

// Cadastro 2: Pessoas
app.use('/api/pessoas', pessoaRoutes); // Endpoint: /api/pessoas

// Cadastro 3: Entregas
app.use('/api/entregas', entregaRoutes); // Endpoint: /api/entregas

// Rota de teste
app.get('/', (req, res) => {
    res.send('API Sistema de Entregas rodando e configurada!');
});

// Inicialização do Servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Acesse: http://localhost:${PORT}`);
});