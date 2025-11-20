const express = require('express');
const router = express.Router();
const entregaController = require('../controllers/entregaController');

// CRUD Completo de Entregas
router.post('/', entregaController.incluir);
router.get('/', entregaController.listar);
router.put('/:id', entregaController.editar);
router.delete('/:id', entregaController.excluir);

module.exports = router;