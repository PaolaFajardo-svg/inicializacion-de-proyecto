# Thunder Client · Middlewares (Guía 3)
Base `http://localhost:5000/api/v1` · en cada petición con body, header `Content-Type: application/json`.

| Prueba | Petición | Esperado |
|---|---|---|
| Auditoría | GET `/health` | 200 y en la terminal `[AUDIT SENA] [fecha] GET /api/v1/health` |
| A · válido | POST `/loans` `{"aula":"301","numeroPC":12,"nombreGuardaEntrega":"Laura Gómez","instructorRecibe":"Carlos Ruiz"}` | **501** (pasó el validador, el controlador aún no está) |
| B · falta campo | POST `/loans` sin `nombreGuardaEntrega` | **400** `Datos del préstamo inválidos.` |
| C · tipo incorrecto | POST `/loans` con `"numeroPC":"doce"` | **400** |
| JSON malformado | POST `/loans` con body `{"aula": "301", numeroPC: }` | **400** `El cuerpo JSON está malformado.` |
| 404 | GET `/no-existe` | **404** `Ruta no encontrada.` |
| D · 500 | GET `http://localhost:5000/__test/error` | **500** genérico, sin stack ni `Error de prueba` |
| Usuarios | POST `/users` con correo sin `@` o `rol:"DIRECTOR"` | 400 |
| Ambientes | POST `/enviorments` `{"nombre":"Sala 1","bloque":"B","capacidadPcs":-1}` | 400 |
| Equipos | POST `/equipments` con `tipo:"LAPIZ"` | 400 |
| Novedades | POST `/incidents` con `prioridad:"URGENTE"` | 400 |
| Panel | GET `/dashboard/enviorments/1` | 400 (el id debe ser UUID) |

Los datos válidos de usuarios, ambientes, equipos y novedades responden 501 hasta conectar los servicios.
