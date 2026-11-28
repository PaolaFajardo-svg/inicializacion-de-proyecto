import test from 'node:test';
import assert from 'node:assert/strict';
import { requestLogger } from '../src/middlewares/logger.middleware';
import { mockReq, runChain } from './helpers';

test('Paso 2 · requestLogger imprime [AUDIT SENA] con fecha, método y ruta y llama next()', async () => {
  const lines: string[] = [];
  const original = console.log;
  console.log = (msg: string) => lines.push(msg);
  try {
    const { reachedEnd } = await runChain([requestLogger], mockReq({ method: 'POST', originalUrl: '/api/v1/loans' }));
    assert.equal(reachedEnd, true);
  } finally {
    console.log = original;
  }
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^\[AUDIT SENA\] \[\d{4}-\d{2}-\d{2}T[\d:.]+Z\] POST \/api\/v1\/loans$/);
});
