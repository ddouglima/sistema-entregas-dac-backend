const express = require('express');
const router = express.Router(); // A variável router é declarada aqui
const usuarioController = require('../controllers/usuarioController');

// Rota POST: Incluir novo usuário (POST /api/usuarios)
router.post('/', usuarioController.incluir);

// Rota GET: Listar todos os usuários (GET /api/usuarios)
router.get('/', usuarioController.listar);

// Rota PUT: Editar um usuário específico (PUT /api/usuarios/:id)
router.put('/:id', usuarioController.editar);

// Rota DELETE: Excluir um usuário específico (DELETE /api/usuarios/:id)
router.delete('/:id', usuarioController.excluir);

// A variável router é exportada aqui (apenas uma vez)
module.exports = router;