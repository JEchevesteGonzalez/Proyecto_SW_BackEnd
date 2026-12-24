const API_BASE_URL = 'https://pokeapi.co/api/v2';

let pokedex = []; 

export function inicializarPokedex() {
  const cache = localStorage.getItem('pokedex');
    
  if (cache) {
    pokedex = JSON.parse(cache);
    return Promise.resolve();
  }
//coger los tipos de pokemon (agua, fuego, planta, etc)
  fetch("https://pokeapi.co/api/v2/type")
    .then(r => r.json())
    .then(data => {
      localStorage.setItem('tiposPokemon', JSON.stringify(data.results));
    });
//coger los pokemon
  return fetch(`${API_BASE_URL}/pokemon?limit=100000&offset=0`)
    .then(respuesta => respuesta.json())
    .then(datos => {
      pokedex = datos.results;
      localStorage.setItem('pokedex', JSON.stringify(datos.results));
    });
}

export function buscarEnApi(termino, tipo, tipoPokemon) {
  const query = termino.toLowerCase().trim();
  let resultadosFiltrados = [];

  if (tipo == 'id') {
    resultadosFiltrados = pokedex.filter(poke => poke.url.endsWith(`/${query}/`));
  } else if (tipo == 'nombre') {
    if (query.length < 3) {
      return Promise.reject(new Error("Debe introducir al menos 3 letras para la búsqueda."));
    }
    resultadosFiltrados = pokedex.filter(poke => poke.name.includes(query));
  }

  if (resultadosFiltrados.length === 0) {
    return Promise.reject(new Error("No se ha encontrado ningún Pokémon."));
  }

  const promesas = resultadosFiltrados.map(poke => 
    fetch(poke.url)
      .then(res => res.json())
      .then(data => {
        let id = data.id;
        let nombre = data.name;
        let imagen = data.sprites.front_default;
        let tipos = data.types.map(t => t.type.name);
        let primeraAparicion;
        if (data && data.game_indices && data.game_indices.length > 0) {
          primeraAparicion = data.game_indices[0].version.name;
        } else {
          primeraAparicion = 'Desconocida';
        }
        return {
          id: id,
          nombre: nombre,
          imagen: imagen,
          tipos: tipos,
          primeraAparicion: primeraAparicion,
        };
      })
  );
   console.log("Promesas de búsqueda:", promesas); // Agrega este console.log para depuración 
  return Promise.all(promesas)
    .then(datos => {
      let detallesFiltrados = datos;

      if (tipoPokemon !== 'todos') {
        detallesFiltrados = datos.filter(poke => poke.tipos.includes(tipoPokemon));
      }

      if (detallesFiltrados.length === 0) {
        throw new Error("No se ha encontrado ningún Pokémon con el tipo seleccionado.");
      }

      return detallesFiltrados;
    });
  
}