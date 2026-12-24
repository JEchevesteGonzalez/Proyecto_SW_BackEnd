import datos from '../data/parseadorTipos.json' with { type: 'json' };
import { Item } from './item.js';
import { ColeccionStorage } from './coleccionStorage.js';
import { inicializarPokedex, buscarEnApi } from './api.js';

const SECCIONES = ['inicio', 'buscador', 'coleccion', 'gestionColeccion','estadisticas', 'ajustes'];

const INICIALIZADORES = {
  buscador: () => {
    const formBuscador = document.getElementById('form-buscador');
    const selectFiltroTipo = document.getElementById('select-filtro-tipo');
    const detalleItem = document.getElementById('detalle-item');

    if (selectFiltroTipo.options.length <= 1) {
      const tipos = JSON.parse(localStorage.getItem('tiposPokemon'));
      tipos.forEach(tipo => {
        const option = document.createElement('option');
        option.value = tipo.name;
        option.textContent = datos.tipos[tipo.name] || tipo.name; // Usa el nombre traducido si está disponible
        selectFiltroTipo.appendChild(option);
      });
    }

    const btnSorpresa = document.getElementById('btn-sorpresa');
    btnSorpresa.addEventListener('click', () => {
      const idAleatorio = Math.floor(Math.random() * 1025) + 1;
      document.getElementById('input-busqueda').value = idAleatorio;
      document.getElementById('select-tipo').value = 'id';
      selectFiltroTipo.value = 'todos';
      // Es como pulsaramos buscar
      formBuscador.dispatchEvent(new Event('submit'));
    });

    formBuscador.addEventListener('submit', (e) => {
      e.preventDefault();

      const inputBusqueda = document.getElementById('input-busqueda');
      const selectTipo = document.getElementById('select-tipo');
      const estadoBusqueda = document.getElementById('estado-busqueda');
      const resultadosBusqueda = document.getElementById('resultados-busqueda');

      const termino = inputBusqueda.value; //Lo que escribe el usuario
      const tipo = selectTipo.value; //Tipo de búsqueda (nombre, id)
      const tipoPokemon = selectFiltroTipo.value; //Tipo de Pokémon (agua, fuego, planta, etc.)

      estadoBusqueda.textContent = 'Buscando en la Pokedex...';
      resultadosBusqueda.innerHTML = '';

      buscarEnApi(termino, tipo, tipoPokemon)
        .then(datos => {
          estadoBusqueda.textContent = '';
          const items = datos.map(d => new Item(d));
          resultadosBusqueda.innerHTML = items.map(item => item.toHTML()).join('');

          const tarjetas = resultadosBusqueda.querySelectorAll('.item-card');
          tarjetas.forEach((tarjeta, i) => {
            tarjeta.addEventListener('click', () => {

              // CAMBIO de seleccionada a seleccionado pq si no va mal
              tarjetas.forEach(t => t.classList.remove('seleccionado'));
              tarjeta.classList.add('seleccionado');

              const itemSeleccionado = items[i];
              detalleItem.innerHTML = itemSeleccionado.toDetalleHTML();

              const formGuardar = document.getElementById('form-guardar-item');
              const mensajeGuardado = document.getElementById('mensaje-guardado');
              formGuardar.addEventListener('submit', (ev) => {
                ev.preventDefault();
                itemSeleccionado.valoracion = document.getElementById('input-valoracion').value;
                itemSeleccionado.comentario = document.getElementById('input-comentario').value;
                itemSeleccionado.fechaGuardado = new Date();

                const guardado = ColeccionStorage.guardar(itemSeleccionado);
                if (guardado) {
                  mensajeGuardado.textContent = 'Guardado en la colección.';
                } else {
                  mensajeGuardado.textContent = 'Este Pokémon ya está en la colección.';
                }
              });
            });
          });
        })
        // ADICIÓN para q los promise.reject funcionen
        .catch(error => {
          estadoBusqueda.textContent = error.message;
        });

    });
  },

  coleccion: () => {
    const filtro = document.getElementById('filtro-valoracion');
    const orden = document.getElementById('orden-campo');

    // ADICIÓN para saber si el user quiere ascendente o descendiente
    const direccion = document.getElementById('orden-direccion');
    
    const lista = document.getElementById('lista-coleccion');
    const detalle = document.getElementById('detalle-coleccion');

    function pintarColeccion() {
      let items = ColeccionStorage.obtenerComoItems();

      items = items.filter(item => item.valoracion >= filtro.value);

      // CAMBIO calc primero la comparacion ascendente y si direccion es 'desc', invertimos el signo (-comparacion) para que valga para ambos campos
      items.sort((a, b) => {
        //esto
        let comparacion = 0;
        if (orden.value === 'nombre') {
          //editamos este y el else para poder dalre el negativo por si lo quiere del sentido contrario con un solo return
          comparacion = a.nombre.localeCompare(b.nombre);        
        } else {
          comparacion = a.valoracion - b.valoracion;
        } if (direccion.value === 'desc') {
          return -comparacion;
        }

        return comparacion;
      });

      lista.innerHTML = items.map(item => item.toHTML()).join('');

      //Fue complicao esto
      const tarjetas = lista.querySelectorAll('.item-card');
      tarjetas.forEach((tarjeta, i) => {
        tarjeta.addEventListener('click', () => {
          // ADICIÓN marca en verde la tarjeta seleccionada en Mi Colección igual que en el Buscador (me daba toc)
          tarjetas.forEach(t => t.classList.remove('seleccionado'));
          tarjeta.classList.add('seleccionado');

          detalle.innerHTML = items[i].toDetalleColeccionHTML();
        });
      });
    }

    filtro.addEventListener('change', pintarColeccion); //Sin parentesis......
    orden.addEventListener('change', pintarColeccion);

    // ADICIÓN vuelve a ordenar y a hacer la lista cuando el usuario cambia entre Ascendente y Descendente
    direccion.addEventListener('change', pintarColeccion);

    pintarColeccion();
  },

  //gestionColeccion: () => {}
  // ADICIÓN de gestionColeccion entero ya q estaba vacío
  gestionColeccion: () => {
    const btnVaciar = document.getElementById('btn-vaciar');
    const listaGestion = document.getElementById('lista-gestion');

    //leer los pokemons ya convertido en items
    function pintarGestion() {
      const items = ColeccionStorage.obtenerComoItems();
      if (items.length === 0) {
        listaGestion.innerHTML = '<p>Todavía no has guardado ningún item.</p>';
        return;
      }
      listaGestion.innerHTML = items.map(item => item.toGestionHTML()).join('');
    }

    //Hacemos lo q pone olbligado en el enunciado "Las acciones de cada item usan delegación de eventos"
    listaGestion.onclick = (e) => {
      const id = Number(e.target.dataset.id);
      if (!id) return;

      //eliminar
      if (e.target.classList.contains('btn-eliminar')) {
        ColeccionStorage.eliminar(id);
        pintarGestion();
      }

      //guardar cambios
      if (e.target.classList.contains('btn-guardar-cambios')) {
        const tarjeta = e.target.closest('.item-card');
        const nuevaVal = Number(tarjeta.querySelector('.edit-valoracion').value);
        const nuevoCom = tarjeta.querySelector('.edit-comentario').value;

        //por si no es correcto lo q se ha insertado o para mostrar q este bien
        if (nuevaVal < 1 || nuevaVal > 5) {
          alert('La valoración debe estar entre 1 y 5.');
          return;
        }

        const items = ColeccionStorage.obtenerComoItems();
        const item = items.find(elem => elem.id === id);
        if (item) {
          item.valoracion = nuevaVal;
          item.comentario = nuevoCom;
          ColeccionStorage.actualizar(item);
          alert('Cambios guardados correctamente.');
        }
      }
    };

    //boton para vaciar
    btnVaciar.onclick = () => {
      if (confirm('¿Estás seguro de que quieres vaciar toda la colección?')) {
        ColeccionStorage.vaciar();
        pintarGestion();
      }
    };

    pintarGestion();
  },

  estadisticas: () => {
    //Estadisticas generales
    //Calculo total coleccion
    var mayPokID = 0;
    var menPokID = 0;
    var mayPokVal = 1;
    var menPokVal = 5;
    var cont1 = 0;
    var cont2 = 0;
    var cont3 = 0;
    var cont4 = 0;
    var cont5 = 0;
    var contPlanta = 0;
    var contFuego = 0;
    var contAgua = 0;
    var contOtros = 0;
    var pokTipos = [];
    var medColeccion = 0;
    var coleccion = JSON.parse(localStorage.getItem("coleccion")) || [];
    const tamColeccion = coleccion.length;
    for(var i=0; i < tamColeccion; i++){
      //Media coleccion
      medColeccion += Number(coleccion[i].valoracion);
      //Mejor Pokemon
      if(coleccion[i].valoracion>mayPokVal){
        mayPokVal = coleccion[i].valoracion;
        mayPokID = i;
      }
      //Peor Pokemon
      if(coleccion[i].valoracion<menPokVal){
        menPokVal = coleccion[i].valoracion;
        menPokID = i;
      }
    //Distribucion Pokemons; conteo de valoraciones de cada entero
    if(coleccion[i].valoracion == 1){
      cont1++;
    }
    if(coleccion[i].valoracion == 2){
      cont2++;
    }
    if(coleccion[i].valoracion == 3){
      cont3++;
    }
    if(coleccion[i].valoracion == 4){
      cont4++;
    }
    if(coleccion[i].valoracion == 5){
      cont5++;
    }
    //Otras estadisticas
    //Estadisticas por tipo
    pokTipos = coleccion[i].tipos;
    for(var j=0; j < pokTipos.length; j++){
      if(pokTipos[j] === "grass"){
        contPlanta++;
      }
      else if(pokTipos[j] === "fire"){
        contFuego++;
      }
      else if(pokTipos[j] === "water"){
        contAgua++;
      }
      else{
        contOtros++;
      }
    }
  }
  //Escribir datos conseguidos
      document.getElementById("p-cont").innerText = `Número de Pokémons en tu colección: ${tamColeccion}`;
      if(tamColeccion>0){
        console.log(medColeccion);
        medColeccion = (medColeccion/tamColeccion).toFixed(3);
        document.getElementById("p-media").innerText = `Valoracion media de los Pokémons: ${medColeccion}`;
        document.getElementById("p-mejor").innerText = `Pokémon mejor valorado: ${coleccion[mayPokID].nombre} (${mayPokVal}/5)`; 
        document.getElementById("p-peor").innerText = `Pokémon peor valorado: ${coleccion[menPokID].nombre} (${menPokVal}/5)`;
      } 
      else{
        document.getElementById("p-media").innerText = `Valoracion media de los Pokémons: ${medColeccion}`;
        document.getElementById("p-mejor").innerText = `Pokémon mejor valorado: No hay ningún Pokémon en tu colección`; 
        document.getElementById("p-peor").innerText = `Pokémon peor valorado: No hay ningún Pokémon en tu colección`;
      }
      document.getElementById("p-dist1").innerText = `Pokémons con valoración de 1/5: ${cont1}`; 
      document.getElementById("p-dist2").innerText = `Pokémons con valoración de 2/5: ${cont2}`; 
      document.getElementById("p-dist3").innerText = `Pokémons con valoración de 3/5: ${cont3}`; 
      document.getElementById("p-dist4").innerText = `Pokémons con valoración de 4/5: ${cont4}`; 
      document.getElementById("p-dist5").innerText = `Pokémons con valoración de 5/5: ${cont5}`; 
      document.getElementById("p-otraPlanta").innerText = `Pokemons de tipo Planta: ${contPlanta}`;
      document.getElementById("p-otraFuego").innerText = `Pokemons de tipo Fuego: ${contFuego}`; 
      document.getElementById("p-otraAgua").innerText = `Pokemons de tipo Agua: ${contAgua}`; 
      document.getElementById("p-otraOtro").innerText = `Pokemons de tipo Otros: ${contOtros}`; 
},

  // ADICIÓN lee si el modo oscuro estaba guardado en localStorage, marca el checkbox y cambia el tema al pulsarlo
  ajustes: () => {
    const checkOscuro = document.getElementById('check-modo-oscuro');
    const temaGuardado = localStorage.getItem('tema');

    if (temaGuardado === 'oscuro') {
      checkOscuro.checked = true;
    }

    checkOscuro.addEventListener('change', () => {
      if (checkOscuro.checked) {
        document.body.classList.add('modo-oscuro');
        localStorage.setItem('tema', 'oscuro');
      } else {
        document.body.classList.remove('modo-oscuro');
        localStorage.setItem('tema', 'claro');
      }
    });
  }

};

async function cargarSeccion(nombre) {
  const contenedor = document.getElementById(`seccion-${nombre}`);

  try {
    const respuesta = await fetch(`templates/${nombre}.html`);
    if (!respuesta.ok) throw new Error(`No se pudo cargar ${nombre}`);

    contenedor.innerHTML = await respuesta.text();

    if (INICIALIZADORES[nombre]) INICIALIZADORES[nombre]();
  } catch (error) {
    contenedor.innerHTML = '<p>Error al cargar esta sección.</p>';
    console.error(error);
  }
}

function mostrarSeccion(nombre) {
  document.querySelectorAll('.seccion').forEach(sec => sec.classList.remove('activa'));
  document.getElementById(`seccion-${nombre}`).classList.add('activa');

  document.querySelectorAll('#menu-principal button').forEach(btn => btn.classList.remove('active'));
  const boton = document.querySelector(`#menu-principal button[data-seccion="${nombre}"]`);
  if (boton) boton.classList.add('active');

  if (nombre == 'coleccion') {
    INICIALIZADORES.coleccion();
  }
  // ADICIÓN refresca la lista de Gestionar Colección cada vez que entras en la pestaña por si guardaste nuevos pokemon en el Buscador (me solia dar errores)
  if (nombre == 'gestionColeccion') {
    INICIALIZADORES.gestionColeccion();
  }

  if(nombre == 'estadisticas'){
    INICIALIZADORES.estadisticas();
  }
}

async function iniciarApp() {
  // ADICIÓN aplica el modo oscuro nada más abrir la web si el usuario lo dejó guardado en localStorage
  if (localStorage.getItem('tema') === 'oscuro') {
    document.body.classList.add('modo-oscuro');
  }

  await Promise.all(SECCIONES.map(cargarSeccion));
  inicializarPokedex()
    .then(() => console.log("Se ha inicializado la Pokedex correctamente."))
    .catch(error => console.error("Error al inicializar la Pokedex:", error));
  mostrarSeccion('inicio');
}

document.getElementById('menu-principal').addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-seccion]');
  if (!boton) return;
  mostrarSeccion(boton.dataset.seccion);
});

iniciarApp();