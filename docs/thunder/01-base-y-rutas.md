# Thunder Client · Base y rutas (Guías 1 y 2)
Base `http://localhost:5000/api/v1` · inicia con `npm run dev`.

| Petición | Esperado |
|---|---|
| GET `/health` | 200 `ControlLabs API operando correctamente` |
| POST `/loans` body `{"aula":"Sala 302 TI","numeroPC":20,"mouse":20,"teclados":20,"nombreGuardaEntrega":"Ana Perez","instructorRecibe":"Carlos Ruiz"}` | **501** |
| GET `/loans/search?room=302&startDate=2026-10-01&endDate=2026-10-15` | **501** |
| GET `/loans/801` | **501** (el mensaje menciona 801) |
| PUT `/loans/801/accept` | **501** (el mensaje menciona 801) |
| GET `/users/search` · POST `/users` · GET `/users/1` · PATCH `/users/1` · DELETE `/users/1` | 501 |
| GET `/enviorments/search` · POST `/enviorments` · PATCH `/enviorments/1` | 501 |
| GET `/equipments/search` · POST `/equipments` · PATCH `/equipments/1` | 501 |
| POST `/incidents` · GET `/incidents` · PATCH `/incidents/1` | 501 |
| GET `/dashboard/summary` | 501 |

Recibir 501 es lo esperado: confirma que el router encontró el handler; no significa que se haya guardado nada.
El POST lleva `Content-Type: application/json`; el GET con filtros va por Query (no body).
