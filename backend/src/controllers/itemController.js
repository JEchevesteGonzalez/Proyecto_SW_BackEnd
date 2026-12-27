const Item = require('../models/Item');

async function buscarItems(req, res, next) {
    try {
        const {
            q,
            campo = 'nombre',
            tipo,
            generacion,
            orden = 'nombre',
            dir = 'asc',
            page,
            limit
        } = req.query;

        const filtro = {};

        if (q) {
            if (campo === 'id') {
                filtro.apiId = q;
            } else {
                const texto = q.replace(
                    /[.*+?^${}()|[\]\\]/g, '\\$&'
                );

                filtro.nombre = {
                    $regex: texto,
                    $options: 'i'
                };
            }
        }

        if (tipo && tipo !== 'todos') {
            filtro.tipos = tipo;
        }

        if (generacion) {
            filtro.generacion = Number(generacion);
        }

        let consulta = Item.find(filtro).sort({
            [orden]: dir === 'asc' ? 1 : -1
        });

        if (page || limit) {
            const pagina = Number(page || 1);
            const limite = Number(limit || 20);

            consulta = consulta
                .skip((pagina - 1) * limite)
                .limit(limite);
        }

        const items = await consulta;

        res.status(200).json({
            success: true,
            data: items,
            message: 'Búsqueda realizada'
        });

    } catch (error) {
        next(error);
    }
}

async function obtenerItem(req, res, next) {
    try {
        const item = await Item.findOne({
            apiId: req.params.id
        });

        if (!item) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: 'Pokémon no encontrado'
                }
            });
        }

        res.status(200).json({
            success: true,
            data: item,
            message: 'Pokémon encontrado'
        });

    } catch (error) {
        next(error);
    }
}

module.exports = { buscarItems, obtenerItem };