Backend (API)

- Stack: Node.js, Express y SQLite (better-sqlite3).
- Endpoints:
  - `POST /tasks` crea una tarea (requiere `title`).
  - `GET /tasks` devuelve todas las tareas.
  - `PUT /tasks/:id` marca una tarea como completada.
- Archivo de esquema: [`backend/schema.sql`](backend/schema.sql).
- Ejecución:

  cd backend
  npm install
  npm run dev

- Pruebas (Jest + Supertest):

  npm test


## Frontend (React + Vite)

- Campo de texto para crear tareas y checkbox para completarlas.
- El servidor de desarrollo proxy pasa solicitudes `/tasks` al backend (`http://localhost:3001`).
- Ejecución:

  cd frontend
  npm install
  npm run dev


## Flujo

1. Levanta la API (`npm run dev` en `backend`).
2. Levanta el frontend (`npm run dev` en `frontend`).
3. Abre `http://localhost:3000` para interactuar con la interfaz.

## Pruebas

Las pruebas cubren los tres endpoints con escenarios felices y de error, usando una base de datos SQLite en memoria para mantener aislamiento y velocidad.
