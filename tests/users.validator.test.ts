import test from 'node:test';
import assert from 'node:assert/strict';
import * as v from '../src/middlewares/validateUser.middleware';
import { mockReq, runChain } from './helpers';

const ok = (_q: unknown, res: any) => { res.status(200).json({ ok: true }); };
const run = (chain: any[], req: Record<string, unknown>) => runChain(chain, mockReq(req));
const ID = 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44';

test('Usuarios · crear: datos válidos pasan; correo, rol, nombre o campos extra inválidos → 400', async () => {
  const valid = { email: 'a@sena.edu.co', nombre: 'Ana', rol: 'ADMIN' };
  assert.equal((await run([v.validateCreateUserPayload, ok], { body: valid })).res.statusCode, 200);
  for (const body of [{ ...valid, email: 'x' }, { ...valid, rol: 'DIRECTOR' }, { ...valid, nombre: ' ' }, { ...valid, extra: 1 }, null, []]) {
    const { res, reachedEnd } = await run([v.validateCreateUserPayload, ok], { body });
    assert.equal(res.statusCode, 400, JSON.stringify(body));
    assert.equal(reachedEnd, false);
  }
});

test('Usuarios · actualizar: acepta email, nombre y activo; rechaza vacío, rol y tipos incorrectos', async () => {
  for (const body of [{ nombre: 'Luz' }, { email: 'l@sena.edu.co' }, { activo: false }, { nombre: 'Luz', activo: true }]) {
    assert.equal((await run([v.validateUpdateUserPayload, ok], { body })).res.statusCode, 200, JSON.stringify(body));
  }
  for (const body of [{}, { rol: 'ADMIN' }, { activo: 'no' }, { email: 'x' }, { nombre: '' }, null]) {
    assert.equal((await run([v.validateUpdateUserPayload, ok], { body })).res.statusCode, 400, JSON.stringify(body));
  }
});

test('Usuarios · id debe ser UUID y filtros rol/activo deben ser válidos', async () => {
  assert.equal((await run([v.validateUserIdParam, ok], { params: { id: ID } })).res.statusCode, 200);
  assert.equal((await run([v.validateUserIdParam, ok], { params: { id: 'abc' } })).res.statusCode, 400);
  assert.equal((await run([v.validateUserQuery, ok], { query: { rol: 'GUARDA', activo: 'true' } })).res.statusCode, 200);
  assert.equal((await run([v.validateUserQuery, ok], { query: {} })).res.statusCode, 200);
  assert.equal((await run([v.validateUserQuery, ok], { query: { rol: 'X' } })).res.statusCode, 400);
  assert.equal((await run([v.validateUserQuery, ok], { query: { activo: 'quizas' } })).res.statusCode, 400);
});
