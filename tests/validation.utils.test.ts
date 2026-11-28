import test from 'node:test';
import assert from 'node:assert/strict';
import * as v from '../src/middlewares/validation.utils';

test('isUuid · acepta UUID válidos (mayúsculas o minúsculas) y rechaza el resto', () => {
  assert.equal(v.isUuid('d3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44'), true);
  assert.equal(v.isUuid('D3EEBC99-9C0B-4EF8-BB6D-6BB9BD380D44'), true);
  for (const x of ['abc', '', 123, null, undefined, 'd3eebc99-9c0b-4ef8-bb6d']) assert.equal(v.isUuid(x), false);
});

test('isEmail · valida formato básico', () => {
  assert.equal(v.isEmail('carlos@sena.edu.co'), true);
  for (const x of ['carlos', 'a@b', '@sena.edu.co', 'a b@c.co', 5]) assert.equal(v.isEmail(x), false);
});

test('isPlainObject / isNonEmptyString / isNonNegativeInteger', () => {
  assert.equal(v.isPlainObject({}), true);
  for (const x of [[], null, 'x', 1]) assert.equal(v.isPlainObject(x), false);
  assert.equal(v.isNonEmptyString(' a '), true);
  for (const x of ['', '   ', 1, null]) assert.equal(v.isNonEmptyString(x), false);
  assert.equal(v.isNonNegativeInteger(0), true);
  for (const x of [-1, 1.5, '1', NaN]) assert.equal(v.isNonNegativeInteger(x), false);
});

test('isOneOf / hasOnlyKeys / queryText', () => {
  assert.equal(v.isOneOf('A', ['A', 'B'] as const), true);
  assert.equal(v.isOneOf('C', ['A', 'B'] as const), false);
  assert.equal(v.hasOnlyKeys({ a: 1 }, ['a', 'b']), true);
  assert.equal(v.hasOnlyKeys({ a: 1, z: 2 }, ['a', 'b']), false);
  assert.equal(v.queryText('x'), 'x');
  assert.equal(v.queryText(['x']), undefined);
  assert.equal(v.queryText(undefined), undefined);
});
