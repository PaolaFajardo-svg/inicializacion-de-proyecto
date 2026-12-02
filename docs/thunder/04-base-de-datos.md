# Thunder Client · Con PostgreSQL y Prisma
Mismas peticiones de `03-servicios.md`; ahora **los datos se conservan al reiniciar el servidor**.

## Preparación (una sola vez)
1. Crea la base: `createdb -U postgres controllabs` (o desde pgAdmin).
2. Crea las tablas: `psql -U postgres -d controllabs -f bd.sql`
3. (Opcional) datos de prueba: `psql -U postgres -d controllabs -f bd.seed.sql`
4. Copia `.env.example` a `.env` y escribe tu contraseña real en `PGPASSWORD`.
5. `npm install` y luego `npm run db:generate` (genera el cliente de Prisma).
6. `npm run dev` → debe imprimir `Servidor ControlLabs corriendo...`. Si falla, revisa las variables `PG*`.

## Qué cambia respecto a la memoria
| Petición | Memoria | PostgreSQL |
|---|---|---|
| POST `/loans` con UUID que no existen | 201 | **404** `El ambiente, el instructor o el guarda indicados no existen.` (clave foránea) |
| POST `/loans` con UUID del seed (`roomId` `d3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44`, `instructorId` `c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33`, `guardaId` `b1eebc99-9c0b-4ef8-bb6d-6bb9bd380b22`, `numeroPc` 1) | 201 | **201** y la fila queda en la tabla `loans` |
| Reiniciar el servidor y GET `/loans/1` | 404 | **200** (el dato persiste) |
| POST `/users` con un correo repetido | 409 | 409 (la base también lo impide con `UNIQUE`) |
| ids de préstamos y novedades | 1, 2, 3… | los asigna PostgreSQL (`IDENTITY`) |

## Verificar en la base
`psql -U postgres -d controllabs -c "SELECT id, estado, accepted_at FROM loans;"`
Tras `PUT /loans/1/accept` debe verse `APROBADO_Y_FIRMADO` con `accepted_at` lleno.

## Probar sin base de datos
Pon `REPOSITORY_DRIVER=memory` en `.env`: usa los repositorios en memoria como en la rama `servicios`.
