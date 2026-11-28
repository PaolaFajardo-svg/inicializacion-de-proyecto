import test from 'node:test';
import assert from 'node:assert/strict';
import { requestLogger } from '../src/middlewares/logger.middleware';
import { globalErrorHandler } from '../src/middlewares/errorHandler.middleware';
import { mockReq, runChain } from './helpers';

test('Prueba D · next(new Error()) llega al manejador global: 500 genérico sin revelar "Error de prueba"', async () => {
  const silenced = console.error, log = console.log;
  console.error = () => undefined; console.log = () => undefined;
  try {
    // mismo handler que registra app.ts en /__test/error
    const testRoute = (_req: unknown, _res: unknown, next: (e?: unknown) => void) => next(new Error('Error de prueba'));
    const { res } = await runChain([requestLogger, testRoute], mockReq({ originalUrl: '/__test/error' }), globalErrorHandler);
    assert.equal(res.statusCode, 500);
    assert.equal(res.body.message, 'Error interno del servidor en ControlLabs');
    assert.ok(!JSON.stringify(res.body).includes('Error de prueba'));
  } finally {
    console.error = silenced; console.log = log;
  }
});
