const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');

const API_URL = 'https://pokeapi.co/api/v2/pokemon';
const TOTAL_POKEMON = 386;

const carpetaDatos = path.join(__dirname, 'data');
const carpetaImagenes = path.join(
    __dirname, '../backend/public/images'
);

// Cola para limitar las peticiones a la API
const cola = [];

const intervalo = setInterval(() => {
    if (cola.length > 0) {
        const tarea = cola.shift();
        tarea();
    }
}, 100);

function limitarPeticion(url) {
    return new Promise((resolve, reject) => {
        cola.push(() => {
            fetch(url).then(resolve).catch(reject);
        });
    });
}

// Sirve tanto para descargar JSON como imágenes
async function descargar(url, destino) {
    const respuesta = await limitarPeticion(url);

    if (!respuesta.ok) {
        throw new Error(`HTTP ${respuesta.status}: ${url}`);
    }

    if (destino) {
        await pipeline(
            Readable.fromWeb(respuesta.body),
            fs.createWriteStream(destino)
        );
    } else {
        return await respuesta.json();
    }
}

function obtenerGeneracion(id) {
    if (id <= 151) return 1;
    if (id <= 251) return 2;
    return 3;
}

async function main() {
    try {
        await fs.promises.mkdir(carpetaDatos, { recursive: true });
        await fs.promises.mkdir(carpetaImagenes, { recursive: true });

        const items = [];

        for (let id = 1; id <= TOTAL_POKEMON; id++) {

            const datos = await descargar(
                `${API_URL}/${encodeURIComponent(id)}`
            );

            const nombreImagen = `${id}.png`;

            await descargar(
                new URL(datos.sprites.front_default).href,
                path.join(carpetaImagenes, nombreImagen)
            );

            items.push({
                apiId: String(datos.id),
                nombre: datos.name,
                imagen: `/images/${nombreImagen}`,
                tipos: datos.types.map(t => t.type.name),
                generacion: obtenerGeneracion(datos.id),
                primeraAparicion:
                    datos.game_indices[0]?.version.name || 'Desconocida',
                altura: datos.height / 10,
                peso: datos.weight / 10
            });

            console.log(`${id}/${TOTAL_POKEMON}: ${datos.name}`);
        }

        await fs.promises.writeFile(
            path.join(carpetaDatos, 'items.json'),
            JSON.stringify(items, null, 2)
        );

        console.log('Descarga completada correctamente.');

    } catch (error) {
        console.error('Error:', error.message);
        process.exitCode = 1;
    } finally {
        clearInterval(intervalo);
    }
}

main();