import test from 'node:test';
import assert from 'node:assert/strict';
import { asCatalogValue, isRecordNotFound, prismaErrorCode, rethrowWriteError } from '../src/db/prisma-errors';
import { DomainError } from '../src/errors/domain.error';

const prismaError = (code: string) => Object.assign(new Error('prisma'), { code });
const codeOf = (fn: () => never) => { try { fn(); } catch (e) { return e instanceof DomainError ? e.code : 'OTRO'; } return 'NADA'; };

test('prisma-errors · prismaErrorCode e isRecordNotFound', () => {
  assert.equal(prismaErrorCode(prismaError('P2002')), 'P2002');
  assert.equal(prismaErrorCode(new Error('x')), undefined);
  assert.equal(prismaErrorCode(null), undefined);
  assert.equal(isRecordNotFound(prismaError('P2025')), true);
  assert.equal(isRecordNotFound(prismaError('P2002')), false);
});

test('prisma-errors · P2002 → CONFLICT, P2003 → NOT_FOUND, P2004 → VALIDATION_ERROR', () => {
  const msgs = { unique: 'repetido', reference: 'no existe' };
  assert.equal(codeOf(() => rethrowWriteError(prismaError('P2002'), msgs)), 'CONFLICT');
  assert.equal(codeOf(() => rethrowWriteError(prismaError('P2003'), msgs)), 'NOT_FOUND');
  assert.equal(codeOf(() => rethrowWriteError(prismaError('P2004'), msgs)), 'VALIDATION_ERROR');
});

test('prisma-errors · un error desconocido o sin mensaje configurado se relanza (acabará en 500)', () => {
  const unknown = new Error('conexión caída');
  assert.throws(() => rethrowWriteError(unknown, {}), (e) => e === unknown);
  assert.throws(() => rethrowWriteError(prismaError('P2002'), {}), (e) => !(e instanceof DomainError));
});

test('prisma-errors · asCatalogValue acepta valores del catálogo y rechaza el resto', () => {
  assert.equal(asCatalogValue('ADMIN', ['ADMIN', 'GUARDA'] as const, 'Rol'), 'ADMIN');
  assert.throws(() => asCatalogValue('X', ['ADMIN'] as const, 'Rol'), /Rol no reconocido/);
});
