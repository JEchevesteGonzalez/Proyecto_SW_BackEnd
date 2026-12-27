const fs = require('fs/promises');
const path = require('path');

const Item = require('../backend/src/models/Item');
const {
    connectDB,
    disconnectDB
} = require('../backend/src/config/db');

async function seed() {
    try {
        await connectDB();

        const archivo = path.join(__dirname, 'data/items.json');
        const contenido = await fs.readFile(archivo, 'utf-8');
        const items = JSON.parse(contenido);

        for (const item of items) {
            await Item.updateOne(
                { apiId: item.apiId },
                { $setOnInsert: item },
                { upsert: true, runValidators: true }
            );
        }

        console.log('Catálogo cargado correctamente');
        console.log('Total de items:', await Item.countDocuments());

    } catch (error) {
        console.error('Error:', error.message);
        process.exitCode = 1;
    } finally {
        await disconnectDB();
    }
}

seed();