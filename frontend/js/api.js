const API_BASE_URL = '/api';

export async function buscarEnApi(termino, tipo, tipoPokemon) {
    const query = termino.toLowerCase().trim();

    if (tipo === 'nombre' && query.length < 3) {
        throw new Error(
            'Debe introducir al menos 3 letras para la búsqueda.'
        );
    }

    const params = new URLSearchParams({
        q: query,
        campo: tipo,
        tipo: tipoPokemon
    });

    const respuesta = await fetch(
        `${API_BASE_URL}/items?${params}`
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(resultado.error.message);
    }

    if (resultado.data.length === 0) {
        throw new Error('No se ha encontrado ningún Pokémon.');
    }

    return resultado.data.map(item => ({
        ...item,
        id: Number(item.apiId)
    }));
}