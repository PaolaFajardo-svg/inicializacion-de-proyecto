import './env.memory';
import test from 'node:test';
import assert from 'node:assert/strict';
import { EquipmentController } from '../src/controllers/equipments.controller';
import { RoomController } from '../src/controllers/enviorments.controller';
import * as v from '../src/middlewares/validateEquipment.middleware';
import * as vr from '../src/middlewares/validateEnviorment.middleware';
import { send, ZERO } from './flow.helpers';

const ids: Record<string, string> = {};
const room = (body: unknown) => send([vr.validateCreateRoomPayload, RoomController.createRoom], { body });
const create = (body: unknown) => send([v.validateCreateEquipmentPayload, EquipmentController.createEquipment], { method: 'POST', body });
const patch = (id: string, body: unknown) => send([v.validateEquipmentIdParam, v.validateUpdateEquipmentPayload, EquipmentController.updateEquipment], { method: 'PATCH', params: { id }, body });

test('Equipos · prepara ambientes y crea computadores hasta la capacidad; el siguiente → 409; periférico → 201', async () => {
  ids.room = (await room({ nombre: 'Sala 302 TI', bloque: 'B', capacidadPcs: 2 })).body.data.id;
  ids.room2 = (await room({ nombre: 'Sala 303', bloque: 'B', capacidadPcs: 5 })).body.data.id;
  ids.mant = (await room({ nombre: 'Sala 400', bloque: 'C', capacidadPcs: 1, estado: 'MANTENIMIENTO' })).body.data.id;
  const pc1 = await create({ placaSena: 'PL-001', codigoActivo: 'ACT-001', tipo: 'COMPUTADOR', roomId: ids.room });
  assert.equal(pc1.statusCode, 201);
  assert.equal(pc1.body.data.estado, 'OPERATIVO');
  ids.pc1 = pc1.body.data.id;
  ids.pc2 = (await create({ placaSena: 'PL-002', codigoActivo: 'ACT-002', tipo: 'COMPUTADOR', roomId: ids.room })).body.data.id;
  assert.equal((await create({ placaSena: 'PL-003', codigoActivo: 'ACT-003', tipo: 'COMPUTADOR', roomId: ids.room })).statusCode, 409);
  const mouse = await create({ placaSena: 'PL-004', codigoActivo: 'ACT-004', tipo: 'MOUSE', roomId: ids.room });
  assert.equal(mouse.statusCode, 201);
  ids.mouse = mouse.body.data.id;
});

test('Equipos · duplicados 409, ambiente inexistente 404, no operativo 409, datos inválidos 400', async () => {
  assert.equal((await create({ placaSena: 'pl-001', codigoActivo: 'NUEVO', tipo: 'MOUSE', roomId: ids.room2 })).statusCode, 409);
  assert.equal((await create({ placaSena: 'NUEVA', codigoActivo: 'act-001', tipo: 'MOUSE', roomId: ids.room2 })).statusCode, 409);
  assert.equal((await create({ placaSena: 'P9', codigoActivo: 'A9', tipo: 'MOUSE', roomId: ZERO })).statusCode, 404);
  assert.equal((await create({ placaSena: 'P9', codigoActivo: 'A9', tipo: 'MOUSE', roomId: ids.mant })).statusCode, 409);
  assert.equal((await create({ placaSena: 'P9', codigoActivo: 'A9', tipo: 'LAPIZ', roomId: ids.room })).statusCode, 400);
  assert.equal((await create({ placaSena: 'P9', codigoActivo: 'A9', tipo: 'MOUSE', roomId: 'xx' })).statusCode, 400);
});

test('Ambientes · no se reduce la capacidad por debajo de los computadores instalados; sí se amplía', async () => {
  const roomPatch = (body: unknown) => send([vr.validateRoomIdParam, vr.validateUpdateRoomPayload, RoomController.updateRoom], { method: 'PATCH', params: { id: ids.room }, body });
  assert.equal((await roomPatch({ capacidadPcs: 1 })).statusCode, 409);
  assert.equal((await roomPatch({ capacidadPcs: 3 })).body.data.capacidadPcs, 3);
});

test('Equipos · GET /search con filtros y GET /:id', async () => {
  const search = (query: Record<string, unknown>) => send([v.validateEquipmentQuery, EquipmentController.getEquipmentsByFilter], { query });
  assert.equal((await search({ roomId: ids.room })).body.data.length, 3);
  assert.equal((await search({ tipo: 'COMPUTADOR' })).body.data.length, 2);
  assert.equal((await search({ tipo: 'X' })).statusCode, 400);
  const byId = (id: string) => send([v.validateEquipmentIdParam, EquipmentController.getEquipmentById], { params: { id } });
  assert.equal((await byId(ids.pc1)).statusCode, 200);
  assert.equal((await byId(ZERO)).statusCode, 404);
});

test('Equipos · PATCH /:id: datos, tipo con cupo, traslado, estado y retiro', async () => {
  assert.equal((await patch(ids.pc2, { placaSena: 'PL-001' })).statusCode, 409);
  assert.equal((await patch(ids.pc2, { codigoActivo: 'ACT-002-B' })).statusCode, 200);
  assert.equal((await patch(ids.mouse, { tipo: 'COMPUTADOR' })).statusCode, 200, 'la sala ya tiene capacidad 3 y 2 instalados');
  assert.equal((await create({ placaSena: 'PL-010', codigoActivo: 'ACT-010', tipo: 'COMPUTADOR', roomId: ids.room })).statusCode, 409);
  await patch(ids.mouse, { tipo: 'MOUSE' });

  assert.equal((await patch(ids.pc1, { roomId: ids.room })).statusCode, 200, 'mismo ambiente: sin efecto');
  assert.equal((await patch(ids.pc1, { roomId: ids.mant })).statusCode, 409);
  assert.equal((await patch(ids.pc1, { roomId: ZERO })).statusCode, 404);
  const moved = await patch(ids.pc1, { roomId: ids.room2 });
  assert.equal(moved.statusCode, 200);
  assert.equal(moved.body.data.roomId, ids.room2);

  assert.equal((await patch(ids.mouse, { estado: 'ROTO' })).statusCode, 400);
  assert.equal((await patch(ids.mouse, { estado: 'FUERA_DE_SERVICIO' })).body.data.estado, 'FUERA_DE_SERVICIO');
  assert.equal((await patch(ids.mouse, { roomId: ids.room2 })).statusCode, 409, 'fuera de servicio no se traslada');
});
