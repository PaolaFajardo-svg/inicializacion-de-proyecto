import test from 'node:test';
import assert from 'node:assert/strict';
import * as v from '../src/middlewares/validateEquipment.middleware';
import { mockReq, runChain } from './helpers';

const ok = (_q: unknown, res: any) => { res.status(200).json({ ok: true }); };
const run = (chain: any[], req: Record<string, unknown>) => runChain(chain, mockReq(req));
const ROOM = 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44';

test('Equipos · crear: válido pasa; tipo, roomId, textos vacíos o campos extra → 400', async () => {
  const valid = { placaSena: 'PL-001', codigoActivo: 'ACT-001', tipo: 'COMPUTADOR', roomId: ROOM };
  assert.equal((await run([v.validateCreateEquipmentPayload, ok], { body: valid })).res.statusCode, 200);
  for (const body of [{ ...valid, tipo: 'LAPIZ' }, { ...valid, roomId: 'xx' }, { ...valid, placaSena: '' }, { ...valid, estado: 'OPERATIVO' }, { placaSena: 'x' }, null]) {
    assert.equal((await run([v.validateCreateEquipmentPayload, ok], { body })).res.statusCode, 400, JSON.stringify(body));
  }
});

test('Equipos · actualizar (datos, estado y traslado por roomId), id y filtros', async () => {
  for (const body of [{ placaSena: 'PL-9' }, { estado: 'FUERA_DE_SERVICIO' }, { roomId: ROOM }, { tipo: 'MOUSE', estado: 'MANTENIMIENTO' }]) {
    assert.equal((await run([v.validateUpdateEquipmentPayload, ok], { body })).res.statusCode, 200, JSON.stringify(body));
  }
  for (const body of [{}, { estado: 'ROTO' }, { roomId: 'abc' }, { tipo: 'X' }, { otro: 1 }]) {
    assert.equal((await run([v.validateUpdateEquipmentPayload, ok], { body })).res.statusCode, 400, JSON.stringify(body));
  }
  assert.equal((await run([v.validateEquipmentIdParam, ok], { params: { id: ROOM } })).res.statusCode, 200);
  assert.equal((await run([v.validateEquipmentIdParam, ok], { params: { id: 'x' } })).res.statusCode, 400);
  assert.equal((await run([v.validateEquipmentQuery, ok], { query: { roomId: ROOM, tipo: 'MOUSE', estado: 'OPERATIVO' } })).res.statusCode, 200);
  assert.equal((await run([v.validateEquipmentQuery, ok], { query: { tipo: 'X' } })).res.statusCode, 400);
  assert.equal((await run([v.validateEquipmentQuery, ok], { query: { roomId: 'x' } })).res.statusCode, 400);
});
