import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLoanPayload } from '../src/middlewares/validateLoan.middleware';
import { mockReq, runChain } from './helpers';

const terminal = (_req: unknown, res: any) => { res.status(501).json({ success: false }); };
const post = (body: unknown) => mockReq({ method: 'POST', originalUrl: '/api/v1/loans', body });
const valid = { aula: '301', numeroPC: 12, nombreGuardaEntrega: 'Laura Gómez', instructorRecibe: 'Carlos Ruiz' };

test('Prueba A · datos válidos: el validador llama next() y llega al controlador', async () => {
  const { res, reachedEnd } = await runChain([validateLoanPayload, terminal], post(valid));
  assert.equal(reachedEnd, true);
  assert.equal(res.statusCode, 501);
});

test('Prueba B · falta nombreGuardaEntrega: 400 y NO llega al controlador', async () => {
  const { nombreGuardaEntrega, ...incompleto } = valid;
  void nombreGuardaEntrega;
  const { res, reachedEnd } = await runChain([validateLoanPayload, terminal], post(incompleto));
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { success: false, error: 'Datos del préstamo inválidos.' });
  assert.equal(reachedEnd, false);
});

test('Prueba C · numeroPC "doce" (texto): 400 antes del controlador', async () => {
  const { res, reachedEnd } = await runChain([validateLoanPayload, terminal], post({ ...valid, numeroPC: 'doce' }));
  assert.equal(res.statusCode, 400);
  assert.equal(reachedEnd, false);
});

test('Extra · 12 (número) pasa y "12" (texto) no; cuerpo que no es objeto → 400', async () => {
  assert.equal((await runChain([validateLoanPayload, terminal], post({ ...valid, numeroPC: 12 }))).res.statusCode, 501);
  assert.equal((await runChain([validateLoanPayload, terminal], post({ ...valid, numeroPC: '12' }))).res.statusCode, 400);
  for (const body of [[], null, undefined, 'texto']) {
    assert.equal((await runChain([validateLoanPayload, terminal], post(body))).res.statusCode, 400);
  }
});
