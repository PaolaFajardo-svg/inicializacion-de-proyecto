# inicializacion-de-proyecto · ControlLabs (SENA ADSO)

API REST (Express 5 + TypeScript) para el control de préstamos de salas de cómputo.
Flujo por capas: **middleware** (valida HTTP) → **controller** (adapta Express) → **service** (reglas de negocio) → **repository** (persistencia en memoria).

## Comandos
```bash
npm install
npm run dev     # http://localhost:5000/api/v1/health   (copia .env.example a .env)
npm run build   # compila a dist/
npm test        # pruebas automatizadas (node:test + tsx)
```

## Ramas (una por guía, cada una parte de la anterior)
| Rama | Contenido |
|---|---|
| `main` | Sesión 1: servidor Express en JavaScript y health check |
| `feat/migracion-typescript` | Guía 2: migración a TypeScript, rutas y controladores 501 de los 6 módulos |
| `middlewares` | Guía 3: logger `[AUDIT SENA]`, validadores/DTO, manejador global de errores, 404 |
| `repositorios` | Guía 4 (1ª parte): `DomainError`, DTO con ids relacionados, repositorios en memoria |
| `servicios` | Guía 4 (2ª parte): servicios, `container.ts`, controladores conectados, panel, `bd.sql` |

## Endpoints (`/api/v1`)
| Módulo | Rutas |
|---|---|
| `/loans` | `POST /` · `GET /search?roomId=` · `GET /:id` · `PUT /:id/accept` |
| `/users` | `POST /` · `GET /search` · `GET /:id` · `PATCH /:id` · `DELETE /:id` (lógico) |
| `/enviorments` | `POST /` · `GET /search` · `GET /:id` · `PATCH /:id` |
| `/equipments` | `POST /` · `GET /search` · `GET /:id` · `PATCH /:id` (datos, estado o traslado con `roomId`) |
| `/incidents` | `POST /` · `GET /` · `GET /:id` · `PATCH /:id` (estado) |
| `/dashboard` | `GET /summary` · `GET /enviorments/:id` · `GET /incidents` |

Códigos: 201 creado · 200 ok · 400 datos inválidos · 404 no existe · 409 conflicto con una regla · 500 error interno genérico.

## Pruebas
- `tests/`: pruebas automatizadas por pieza (validadores, errores, repositorios, servicios y flujos completos).
- `docs/thunder/`: peticiones de Thunder Client por guía, con el resultado esperado.

## Pendiente (según las guías)
Autenticación/roles (`verifyRole`), verificar que ambiente, instructor y guarda existan al crear un préstamo, y la conexión real a PostgreSQL (`bd.sql` es la proyección).
