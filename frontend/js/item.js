  import datosTipos from '../data/parseadorTipos.json' with { type: 'json' };
  export class Item {
    constructor(datos) {
      this.id = datos.id;
      this.nombre = datos.nombre;
      this.imagen = datos.imagen;
      this.tipos = datos.tipos;
      this.primeraAparicion = datos.primeraAparicion;

      this.valoracion = datos.valoracion;
      this.comentario = datos.comentario;
      this.fechaGuardado = datos.fechaGuardado;

      this.altura = datos.altura;
      this.peso = datos.peso;
      this.generacion = datos.generacion;
    }

    toHTML() {
      return `
        <div class="item-card" data-id="${this.id}">
          <img src="${this.imagen}">
          <h4>ID: ${this.id} - ${this.nombre}</h4>
          <p>Tipos: ${this.tipos.map(t => datosTipos.tipos[t] || t).join(', ')}</p>
        </div>
      `;
    }

    toDetalleHTML() {
      return `
        <div class="detalle-contenido">
        <img src="${this.imagen}">
        <h4>ID: ${this.id} - ${this.nombre}</h4>
        <p>Tipos: ${this.tipos.map(t => datosTipos.tipos[t] || t).join(', ')}</p>
        <p>Primera aparición: ${this.primeraAparicion}</p>
        
        <p>Altura: ${this.altura ?? 'Desconocida'} m</p>
        <p>Peso: ${this.peso ?? 'Desconocido'} kg</p>
        <p>Generación: ${this.generacion ?? 'Desconocida'}</p>

        <form id="form-guardar-item">
        
        <form id="form-guardar-item">
          <label>Valoración (1-5):</label>
          <input type="number" id="input-valoracion" min="1" max="5" required>
          
          <label>Comentario:</label>
          <textarea id="input-comentario"></textarea>
          
          <button type="submit">Guardar en colección</button>
        </form>
        <p id="mensaje-guardado"></p>
      </div>
      `;
    }

  // ADICIÓN genera el HTML de cada pokemon en la vista Gestionar Colección con sus campos editables y botones de accion
  toGestionHTML() {
    return `
      <div class="item-card" data-id="${this.id}">
        <img src="${this.imagen}">
        <h4>ID: ${this.id} - ${this.nombre}</h4>
        <p>Tipos: ${this.tipos.map(t => datosTipos.tipos[t] || t).join(', ')}</p>
        
        <label>Valoración (1-5):
          <input type="number" class="edit-valoracion" min="1" max="5" value="${this.valoracion}">
        </label>
        <br>
        <label>Comentario:
          <textarea class="edit-comentario">${this.comentario || ''}</textarea>
        </label>
        <br>
        <button type="button" class="btn-guardar-cambios" data-id="${this.id}">Guardar cambios</button>
        <button type="button" class="btn-eliminar" data-id="${this.id}">Eliminar</button>
      </div>
    `;
  }

    toDetalleColeccionHTML() {
    return `
      <div class="detalle-contenido">
        <img src="${this.imagen}">
        <h4>ID: ${this.id} - ${this.nombre}</h4>
        <p>Tipos: ${this.tipos.map(t => datosTipos.tipos[t] || t).join(', ')}</p>
        <p>Primera aparición: ${this.primeraAparicion}</p>
        <p>Altura: ${this.altura ?? 'Desconocida'} m</p>
        <p>Peso: ${this.peso ?? 'Desconocido'} kg</p>
        <p>Generación: ${this.generacion ?? 'Desconocida'}</p>
        <p>Valoración: ${this.valoracion}</p>
        <p>Comentario: ${this.comentario}</p>
        <p>Fecha: ${this.fechaGuardado}</p>
      </div>
    `;
  }

    toStorageObject() {
    return {
        id: this.id,
        nombre: this.nombre,
        imagen: this.imagen,
        tipos: this.tipos,
        primeraAparicion: this.primeraAparicion,
        altura: this.altura,
        peso: this.peso,
        generacion: this.generacion,
        valoracion: this.valoracion,
        comentario: this.comentario,
        fechaGuardado: this.fechaGuardado
    };
}

    static fromStorageObject(obj) {
      return new Item(obj);
    }
  }
