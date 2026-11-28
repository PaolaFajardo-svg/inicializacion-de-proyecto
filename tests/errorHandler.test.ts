import test from 'node:test';
import assert from 'node:assert/strict';
import { globalErrorHandler } from '../src/middlewares/errorHandler.middleware';
import { DomainError } from '../src/errors/domain.error';
import { mockReq, runChain } from './helpers';

const quiet = <T>(fn: () => Promise<T>) => async () => {
  const original = console.error;
  console.error = () => undefined;
  try { return await fn(); } finally { console.error = original; }
};

test('Manejador global · JSON malformado (entity.parse.failed) responde 400', async () => {
  const err = Object.assign(new SyntaxError('Unexpected token'), { type: 'entity.parse.failed' });
  const { res } = await runChain([(_q, _r, next) => next(err)], mockReq(), globalErrorHandler);
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { success: false, error: 'El cuerpo JSON está malformado.' });
});

test('Manejador global · error inesperado responde 500 genérico, sin stack ni mensaje interno', quiet(async () => {
  const { res } = await runChain([(_q, _r, next) => next(new Error('secreto interno'))], mockReq(), globalErrorHandler);
  assert.equal(res.statusCode, 500);
  assert.equal(res.body.status, 'error');
  assert.equal(res.body.message, 'Error interno del servidor en ControlLabs');
  assert.ok(!Number.isNaN(Date.parse(res.body.timestamp)));
  const serialized = JSON.stringify(res.body);
  assert.ok(!serialized.includes('secreto interno'));
  assert.ok(!serialized.includes('stack'));
}));

test('Manejador global · si ya se enviaron headers delega con next(err)', () => {
  const res: any = { headersSent: true };
  let delegated: unknown;
  const boom = new Error('x');
  globalErrorHandler(boom, mockReq() as any, res, (e?: unknown) => { delegated = e; });
  assert.equal(delegated, boom);
});

test('Manejador global · DomainError se traduce a 400 / 404 / 409 con su code', async () => {
  for (const [code, status] of [['VALIDATION_ERROR', 400], ['NOT_FOUND', 404], ['CONFLICT', 409]] as const) {
    const { res } = await runChain([(_q, _r, next) => next(new DomainError(code, 'mensaje'))], mockReq(), globalErrorHandler);
    assert.equal(res.statusCode, status);
    assert.deepEqual(res.body, { success: false, code, error: 'mensaje' });
  }
});
