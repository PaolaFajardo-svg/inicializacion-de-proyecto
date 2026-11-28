# inicializacion-de-proyecto · ControlLabs (SENA ADSO)

API REST para el control de préstamos de salas de cómputo del SENA.

## Estructura (Clean Architecture)
- `server.js`: arranque HTTP (carga `.env` y escucha en `PORT`)
- `src/app.js`: configuración de Express (cors, json, health check)

## Comandos
```bash
npm install
npm run dev      # http://localhost:5000/api/v1/health
```
