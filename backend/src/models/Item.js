const mongoose = require('mongoose');

const tiposPokemon = [
    'normal', 'fire', 'water', 'electric',
    'grass', 'ice', 'fighting', 'poison',
    'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'dark',
    'steel', 'fairy'
];

const itemSchema = new mongoose.Schema({
    apiId: {
        type: String,
        required: true,
        unique: true
    },
    nombre: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 100
    },
    imagen: {
        type: String,
        required: true
    },
    tipos: [{
        type: String,
        enum: tiposPokemon,
        required: true
    }],
    generacion: {
        type: Number,
        required: true,
        min: 1,
        max: 3
    },
    primeraAparicion: {
        type: String,
        required: true
    },
    altura: {
        type: Number,
        required: true,
        min: 0
    },
    peso: {
        type: Number,
        required: true,
        min: 0
    }
});

module.exports = mongoose.model('Item', itemSchema);