# Explorador de Pokémon - Sistemas Web

Grupo 8 - UPV/EHU - Curso 2026/2027

## Back-End: Milestone 1

Aplicación de exploración y colección de Pokémon.
El catálogo contiene los 386 Pokémon de las tres
primeras generaciones.

## Estructura

- frontend/: aplicación Front-End.
- backend/: servidor Express, modelos y API REST.
- database/: scripts de scraping y seed.

## Instalación

Desde la raíz del proyecto:

```bash
npm --prefix backend ci
```

Crear backend/.env a partir de backend/.env.example
y configurar la conexión a MongoDB Atlas.

## Preparación de los datos

Si se necesita regenerar el catálogo y las imágenes:

```bash
node database/scraping.js
```

Para cargar los datos en MongoDB:

```bash
node database/seed.js
```

El seed puede ejecutarse varias veces sin duplicar
los Pokémon.

## Arranque

```bash
npm --prefix backend start
```

Abrir http://localhost:3000 en el navegador.

## API REST

- GET /api/items: consulta el catálogo.
- GET /api/items/:id: obtiene un Pokémon por su apiId.

La API permite búsquedas, filtros por tipo y generación,
ordenación y paginación.

## Estado actual

La colección personal permanece en localStorage
hasta la implementación del Milestone 3.

El Front-End utiliza la API propia del servidor Express.
La configuración privada no se incluye en el repositorio.