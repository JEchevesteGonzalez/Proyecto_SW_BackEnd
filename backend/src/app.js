const express = require('express');
const path = require('path');

const logger = require('./middlewares/logger');
const errorHandler = require('./middlewares/errorHandler');
const itemsRouter = require('./routes/items');

const app = express();

app.use(logger);
app.use(express.json());

app.use('/api/items', itemsRouter);

app.use('/images', express.static(
    path.join(__dirname, '../public/images')
));

app.use(express.static(
    path.join(__dirname, '../../frontend')
));

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: 'La ruta no existe'
        }
    });
});

app.use(errorHandler);

module.exports = app;