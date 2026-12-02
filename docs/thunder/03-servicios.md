# Thunder Client · Capa de servicios (Guía 4)
Base `http://localhost:5000/api/v1` · `Content-Type: application/json` en peticiones con body.
**Los datos viven en memoria: se borran al reiniciar el servidor.** Sigue el orden y copia cada `data.id`.

## 1. Usuarios → guarda `ADMIN_ID`, `GUARDA_ID`, `INSTRUCTOR_ID`
1. POST `/users` `{"email":"admin@sena.edu.co","nombre":"Admin SENA","rol":"ADMIN"}` → **201**
2. POST `/users` `{"email":"guarda@sena.edu.co","nombre":"Laura Gómez","rol":"GUARDA"}` → 201
3. POST `/users` `{"email":"carlos@sena.edu.co","nombre":"Carlos Ruiz","rol":"INSTRUCTOR"}` → 201
4. POST `/users` repitiendo un correo (aunque cambien mayúsculas) → **409**
5. POST `/users` con `"rol":"DIRECTOR"` o correo sin `@` → **400**
6. GET `/users/search` · `?rol=GUARDA` · `?activo=false` → 200 · `?rol=X` → 400
7. GET `/users/{ADMIN_ID}` → 200 · `/users/abc` → 400 · `/users/00000000-0000-4000-8000-000000000000` → 404
8. PATCH `/users/{GUARDA_ID}` `{"nombre":"Laura G."}` → 200 · `{"rol":"ADMIN"}` → 400 · `{"email":"admin@sena.edu.co"}` → 409
9. DELETE `/users/{INSTRUCTOR_ID}` → 200 con `activo:false` (eliminación lógica); PATCH `{"activo":true}` lo reactiva

## 2. Ambientes → guarda `ROOM_ID` (capacidad 2) y `ROOM2_ID`
1. POST `/enviorments` `{"nombre":"Sala 302 TI","bloque":"B","capacidadPcs":2}` → **201** (OPERATIVO)
2. POST `/enviorments` `{"nombre":"Sala 303","bloque":"B","capacidadPcs":5}` → 201
3. Repetir nombre → **409** · `"capacidadPcs":-1` → **400**
4. GET `/enviorments/search?bloque=B` · `?estado=OPERATIVO` → 200 · GET `/enviorments/{ROOM_ID}` → 200
5. PATCH `/enviorments/{ROOM_ID}` `{"estado":"MANTENIMIENTO"}` → 200 (vuelve a `OPERATIVO` antes de seguir)

## 3. Equipos → guarda `PC1_ID`, `PC2_ID`
1. POST `/equipments` `{"placaSena":"PL-001","codigoActivo":"ACT-001","tipo":"COMPUTADOR","roomId":"{ROOM_ID}"}` → **201**
2. Igual con `PL-002 / ACT-002` → 201
3. Un tercer COMPUTADOR en `ROOM_ID` → **409** (capacidad 2) · un `MOUSE` (`PL-004 / ACT-004`) → 201 (los periféricos no cuentan)
4. Placa o código repetidos → 409 · `roomId` inexistente → 404 · `tipo` inválido → 400
5. PATCH `/enviorments/{ROOM_ID}` `{"capacidadPcs":1}` → **409** (hay 2 instalados) · con `3` → 200
6. PATCH `/equipments/{PC1_ID}` `{"roomId":"{ROOM2_ID}"}` → 200 (traslado)
7. PATCH `/equipments/{PC2_ID}` `{"estado":"FUERA_DE_SERVICIO"}` → 200; luego `{"roomId":"{ROOM2_ID}"}` → **409**
8. GET `/equipments/search?roomId={ROOM_ID}` · `?tipo=COMPUTADOR` · GET `/equipments/{PC1_ID}` → 200

## 4. Préstamos
1. POST `/loans` `{"roomId":"{ROOM_ID}","instructorId":"{INSTRUCTOR_ID}","guardaId":"{GUARDA_ID}","numeroPc":1}` → **201** `PENDIENTE_APROBACION`
2. Mismo body con `"numeroPc":0` → **400** `VALIDATION_ERROR` (servicio) · con `"aula":"301"` o `"roomId":"abc"` → **400** (middleware)
3. GET `/loans/search?roomId={ROOM_ID}` → 200 · `?roomId=xxx` → 400
4. GET `/loans/1` → 200 · `/loans/999` → 404 · `/loans/abc` → 400
5. PUT `/loans/1/accept` → 200 `APROBADO_Y_FIRMADO` · repetir → **409** · `/loans/999/accept` → 404

## 5. Novedades → guarda `INC_ID`
1. POST `/incidents` `{"equipmentId":"{PC2_ID}","reportedBy":"{GUARDA_ID}","descripcion":"No enciende","prioridad":"ALTA"}` → **201** `PENDIENTE`
2. `equipmentId` o `reportedBy` inexistentes → 404 · `prioridad:"URGENTE"` → 400 · reportante inactivo → 409
3. PATCH `/incidents/{INC_ID}` `{"estado":"RESUELTA","resolvedBy":"{ADMIN_ID}"}` → **409** (no se salta EN_PROCESO)
4. `{"estado":"EN_PROCESO"}` → 200 · `{"estado":"RESUELTA"}` → **400** (falta responsable) · con `resolvedBy` → 200 (con `resolvedAt`)
5. `{"estado":"EN_PROCESO"}` otra vez → 409 (no se reabre)
6. GET `/incidents?estado=PENDIENTE` · `?prioridad=ALTA` · `?equipmentId={PC2_ID}` · GET `/incidents/{INC_ID}` → 200

## 6. Panel (solo lectura)
- GET `/dashboard/summary` → totales de usuarios, ambientes, equipos, préstamos y novedades
- GET `/dashboard/enviorments/{ROOM_ID}` → ocupación de computadores, préstamos y novedades abiertas
- GET `/dashboard/enviorments/1` → 400 · con un UUID inexistente → 404
- GET `/dashboard/incidents` → conteos y novedades abiertas ordenadas por prioridad

## 7. Errores globales
GET `/no-existe` → 404 · GET `http://localhost:5000/__test/error` → 500 genérico · POST con JSON roto → 400
