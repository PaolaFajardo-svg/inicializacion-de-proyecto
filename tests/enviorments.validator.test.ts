import test from 'node:test';
import assert from 'node:assert/strict';
import * as v from '../src/middlewares/validateEnviorment.middleware';
import { mockReq, runChain } from './helpers';

const ok = (_q: unknown, res: any) => { res.status(200).json({ ok: true }); };
const run = (chain: any[], req: Record<string, unknown>) => runChain(chain, mockReq(req));

test('Ambientes · crear: válido pasa; capacidad negativa, decimal o texto, estado inválido → 400', async () => {
  const valid = { nombre: 'Sala 302 TI', bloque: 'B', capacidadPcs: 30 };
  assert.equal((await run([v.validateCreateRoomPayload, ok], { body: valid })).res.statusCode, 200);
  assert.equal((await run([v.validateCreateRoomPayload, ok], { body: { ...valid, estado: 'MANTENIMIENTO' } })).res.statusCode, 200);
  for (const body of [{ ...valid, capacidadPcs: -1 }, { ...valid, capacidadPcs: 1.5 }, { ...valid, capacidadPcs: '3' }, { ...valid, estado: 'ROTO' }, { ...valid, nombre: '' }, { bloque: 'B' }, null]) {
    assert.equal((await run([v.validateCreateRoomPayload, ok], { body })).res.statusCode, 400, JSON.stringify(body));
  }
});

test('Ambientes · actualizar, id y filtros', async () => {
  assert.equal((await run([v.validateUpdateRoomPayload, ok], { body: { capacidadPcs: 0, estado: 'INACTIVO' } })).res.statusCode, 200);
  for (const body of [{}, { capacidadPcs: -5 }, { estado: 'X' }, { otro: 1 }]) {
    assert.equal((await run([v.validateUpdateRoomPayload, ok], { body })).res.statusCode, 400, JSON.stringify(body));
  }
  assert.equal((await run([v.validateRoomIdParam, ok], { params: { id: 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44' } })).res.statusCode, 200);
  assert.equal((await run([v.validateRoomIdParam, ok], { params: { id: '5' } })).res.statusCode, 400);
  assert.equal((await run([v.validateRoomQuery, ok], { query: { estado: 'OPERATIVO', bloque: 'B' } })).res.statusCode, 200);
  assert.equal((await run([v.validateRoomQuery, ok], { query: { estado: 'X' } })).res.statusCode, 400);
});
