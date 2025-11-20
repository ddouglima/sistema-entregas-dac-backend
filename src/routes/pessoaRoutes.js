const express = require('express');
const router = express.Router();
const pessoaController = require('../controllers/pessoaController');

// CRUD Completo de Pessoas
router.post('/', pessoaController.incluir);
router.get('/', pessoaController.listar);
router.put('/:id', pessoaController.editar);
router.delete('/:id', pessoaController.excluir);

module.exports = router;