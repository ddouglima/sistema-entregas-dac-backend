const express = require('express');
const router = express.Router();
const loginController = require('../controllers/loginController');

// Rota POST para /api/auth/login
// O servidor.js já mapeou este arquivo para o caminho '/api/auth'
router.post('/login', loginController.login);

module.exports = router;