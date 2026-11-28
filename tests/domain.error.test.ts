import test from 'node:test';
import assert from 'node:assert/strict';
import { DomainError } from '../src/errors/domain.error';

test('DomainError · es un Error con code, name y message estables', () => {
  const e = new DomainError('NOT_FOUND', 'no existe');
  assert.ok(e instanceof Error);
  assert.ok(e instanceof DomainError);
  assert.equal(e.code, 'NOT_FOUND');
  assert.equal(e.name, 'DomainError');
  assert.equal(e.message, 'no existe');
});
