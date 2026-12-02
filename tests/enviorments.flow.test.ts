import './env.memory';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomController } from '../src/controllers/enviorments.controller';
import * as v from '../src/middlewares/validateEnviorment.middleware';
import { send, ZERO } from './flow.helpers';

const create = [v.validateCreateRoomPayload, RoomController.createRoom];
const ids: Record<string, string> = {};

test('Ambientes · crear → 201 (OPERATIVO por defecto); nombre duplicado 409; capacidad inválida 400', async () => {
  const a = await send(create, { method: 'POST', body: { nombre: 'Sala 302 TI', bloque: 'B', capacidadPcs: 2 } });
  assert.equal(a.statusCode, 201);
  assert.equal(a.body.data.estado, 'OPERATIVO');
  ids.a = a.body.data.id;
  ids.m = (await send(create, { body: { nombre: 'Sala 400', bloque: 'C', capacidadPcs: 1, estado: 'MANTENIMIENTO' } })).body.data.id;
  assert.equal((await send(create, { body: { nombre: 'sala 302 ti', bloque: 'B', capacidadPcs: 2 } })).statusCode, 409);
  for (const capacidadPcs of [-1, 1.5, '3']) {
    assert.equal((await send(create, { body: { nombre: 'X', bloque: 'B', capacidadPcs } })).statusCode, 400);
  }
});

test('Ambientes · GET /search con filtros y GET /:id (200, 404, 400)', async () => {
  const search = (query: Record<string, unknown>) => send([v.validateRoomQuery, RoomController.getRoomsByFilter], { query });
  assert.equal((await search({})).body.data.length, 2);
  assert.equal((await search({ estado: 'MANTENIMIENTO' })).body.data.length, 1);
  assert.equal((await search({ bloque: 'B' })).body.data.length, 1);
  assert.equal((await search({ estado: 'X' })).statusCode, 400);
  const byId = (id: string) => send([v.validateRoomIdParam, RoomController.getRoomById], { params: { id } });
  assert.equal((await byId(ids.a)).statusCode, 200);
  assert.equal((await byId(ZERO)).statusCode, 404);
  assert.equal((await byId('5')).statusCode, 400);
});

test('Ambientes · PATCH /:id actualiza datos y estado; nombre ajeno 409; vacío 400', async () => {
  const patch = (id: string, body: unknown) => send([v.validateRoomIdParam, v.validateUpdateRoomPayload, RoomController.updateRoom], { method: 'PATCH', params: { id }, body });
  const ok = await patch(ids.a, { capacidadPcs: 5, bloque: 'A', estado: 'INACTIVO' });
  assert.equal(ok.statusCode, 200);
  assert.deepEqual([ok.body.data.capacidadPcs, ok.body.data.bloque, ok.body.data.estado], [5, 'A', 'INACTIVO']);
  assert.equal((await patch(ids.a, { nombre: 'Sala 400' })).statusCode, 409);
  assert.equal((await patch(ids.a, {})).statusCode, 400);
  assert.equal((await patch(ZERO, { bloque: 'Z' })).statusCode, 404);
});
