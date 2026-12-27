const express = require('express');
const { query, param } = require('express-validator');
const controller = require('../controllers/itemController');
const validar = require('../middlewares/validar');

const router = express.Router();

router.get('/', [
    query('q').optional().isString().isLength({ max: 100 }),
    query('campo').optional().isIn(['nombre', 'id']),
    query('tipo').optional().isIn([
        'todos', 'normal', 'fire', 'water',
        'electric', 'grass', 'ice', 'fighting',
        'poison', 'ground', 'flying', 'psychic',
        'bug', 'rock', 'ghost', 'dragon',
        'dark', 'steel', 'fairy'
    ]),
    query('orden').optional().isIn([
        'nombre', 'altura', 'peso', 'generacion'
    ]),
    query('dir').optional().isIn(['asc', 'desc']),
    query('generacion').optional().isInt({ min: 1, max: 3 }),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 386 })
], validar, controller.buscarItems);

router.get('/:id', [
    param('id').isString().isLength({ min: 1, max: 100 })
], validar, controller.obtenerItem);

module.exports = router;