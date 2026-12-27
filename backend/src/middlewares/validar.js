const { validationResult } = require('express-validator');

function validar(req, res, next) {
    const errores = validationResult(req);

    if (!errores.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Datos inválidos',
                details: errores.array()
            }
        });
    }

    next();
}

module.exports = validar;