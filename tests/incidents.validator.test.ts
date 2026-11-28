import test from 'node:test';
import assert from 'node:assert/strict';
import * as v from '../src/middlewares/validateIncident.middleware';
import { mockReq, runChain } from './helpers';

const ok = (_q: unknown, res: any) => { res.status(200).json({ ok: true }); };
const run = (chain: any[], req: Record<string, unknown>) => runChain(chain, mockReq(req));
const ID = 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44';

test('Novedades · crear: válido pasa; UUID, descripción o prioridad inválidos → 400', async () => {
  const valid = { equipmentId: ID, reportedBy: ID, descripcion: 'No enciende', prioridad: 'ALTA' };
  assert.equal((await run([v.validateCreateIncidentPayload, ok], { body: valid })).res.statusCode, 200);
  for (const body of [{ ...valid, equipmentId: 'x' }, { ...valid, reportedBy: 1 }, { ...valid, descripcion: ' ' }, { ...valid, prioridad: 'URGENTE' }, { ...valid, extra: 1 }, null]) {
    assert.equal((await run([v.validateCreateIncidentPayload, ok], { body })).res.statusCode, 400, JSON.stringify(body));
  }
});

test('Novedades · estado, id numérico y filtros', async () => {
  assert.equal((await run([v.validateIncidentStatusPayload, ok], { body: { estado: 'EN_PROCESO' } })).res.statusCode, 200);
  assert.equal((await run([v.validateIncidentStatusPayload, ok], { body: { estado: 'RESUELTA', resolvedBy: ID } })).res.statusCode, 200);
  for (const body of [{}, { estado: 'CERRADA' }, { estado: 'RESUELTA', resolvedBy: 'x' }, { estado: 'RESUELTA', otro: 1 }]) {
    assert.equal((await run([v.validateIncidentStatusPayload, ok], { body })).res.statusCode, 400, JSON.stringify(body));
  }
  assert.equal((await run([v.validateIncidentIdParam, ok], { params: { id: '12' } })).res.statusCode, 200);
  for (const id of ['0', '-1', 'abc', '1.5']) assert.equal((await run([v.validateIncidentIdParam, ok], { params: { id } })).res.statusCode, 400, id);
  assert.equal((await run([v.validateIncidentQuery, ok], { query: { estado: 'PENDIENTE', prioridad: 'ALTA', equipmentId: ID } })).res.statusCode, 200);
  assert.equal((await run([v.validateIncidentQuery, ok], { query: { prioridad: 'X' } })).res.statusCode, 400);
});
