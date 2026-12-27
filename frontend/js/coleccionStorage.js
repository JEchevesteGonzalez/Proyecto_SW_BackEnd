import { Item } from './item.js';

const CLAVE_COLECCION = 'coleccion';

export class ColeccionStorage {
  static obtenerTodos() {
    const datos = localStorage.getItem('coleccion');
    if (datos) {
      return JSON.parse(datos);
    }
    return [];
  }

  static guardar(item) {
    const coleccion = ColeccionStorage.obtenerTodos();
    const existe = coleccion.filter(elem => elem.id == item.id);
    if (existe.length > 0) {
      return false;
    }
    coleccion.push(item.toStorageObject());
    localStorage.setItem('coleccion', JSON.stringify(coleccion));
    return true;
  }

  // ADICIÓN el Paso 3 pide un método actualizar(item) para guardar la nueva valoracion y comentario de un pokmeon ya existente
  static actualizar(itemActualizado) {
    const coleccion = ColeccionStorage.obtenerTodos();
    const nuevaColeccion = coleccion.map(elem => {
      if (elem.id == itemActualizado.id) {
        return itemActualizado.toStorageObject();
      }
      return elem;
    });
    localStorage.setItem('coleccion', JSON.stringify(nuevaColeccion));
  }

  static obtenerComoItems() {
    return ColeccionStorage.obtenerTodos().map(obj => Item.fromStorageObject(obj));
  }

  static eliminar(id) {
    const coleccion = ColeccionStorage.obtenerTodos();
    const coleccionFiltrada = coleccion.filter(item => item.id !== id);
    localStorage.setItem('coleccion', JSON.stringify(coleccionFiltrada));
  }

  static vaciar() {
    localStorage.removeItem('coleccion');
  }
}
