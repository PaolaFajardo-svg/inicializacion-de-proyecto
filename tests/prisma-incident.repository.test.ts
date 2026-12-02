import test from 'node:test';
import assert from 'node:assert/strict';
import type { PrismaClient } from '@prisma/client';
import { PrismaIncidentRepository } from '../src/repositories/prisma-incident.repository';
import { DomainError } from '../src/errors/domain.error';

const row = (over: Record<string, unknown> = {}) => ({
  id: 3n, equipmentId: 'e1', reportedBy: 'u1', descripcion: 'No enciende', prioridad: 'ALTA', estado: 'PENDIENTE',
  createdAt: new Date('2026-12-02T10:00:00.000Z'), resolvedAt: null, resolvedBy: null, ...over
});
const fake = (incident: Record<string, (args: any) => unknown>) => ({ incident }) as unknown as PrismaClient;

test('Novedades (Prisma) · create mapea BigInt a number y deja estado/fechas a la base', async () => {
  let received: any;
  const repo = new PrismaIncidentRepository(fake({ create: async (a) => { received = a; return row(); } }));
  const i = await repo.create({ equipmentId: 'e1', reportedBy: 'u1', descripcion: 'No enciende', prioridad: 'ALTA' });
  assert.deepEqual(received.data, { equipmentId: 'e1', reportedBy: 'u1', descripcion: 'No enciende', prioridad: 'ALTA' });
  assert.equal(i.id, 3);
  assert.equal(i.estado, 'PENDIENTE');
  assert.equal(i.resolvedAt, null);
});

test('Novedades (Prisma) · equipo o reportante inexistente (P2003) → NOT_FOUND', async () => {
  const repo = new PrismaIncidentRepository(fake({ create: async () => { throw Object.assign(new Error('fk'), { code: 'P2003' }); } }));
  await assert.rejects(repo.create({ equipmentId: 'x', reportedBy: 'y', descripcion: 'd', prioridad: 'BAJA' }), (e: unknown) => e instanceof DomainError && e.code === 'NOT_FOUND');
});

test('Novedades (Prisma) · findAll filtra y findById usa BigInt', async () => {
  const calls: any[] = [];
  const repo = new PrismaIncidentRepository(fake({
    findMany: async (a) => { calls.push(a); return [row()]; },
    findUnique: async (a) => { calls.push(a); return null; }
  }));
  await repo.findAll({ estado: 'PENDIENTE', prioridad: 'ALTA', equipmentId: 'e1' });
  assert.deepEqual(calls[0].where, { estado: 'PENDIENTE', prioridad: 'ALTA', equipmentId: 'e1' });
  assert.equal(await repo.findById(5), null);
  assert.equal(calls[1].where.id, 5n);
});

test('Novedades (Prisma) · updateStatus: condicional, al resolver guarda fecha y responsable; null si el estado no coincide', async () => {
  let args: any;
  let count = 1;
  const repo = new PrismaIncidentRepository(fake({
    updateMany: async (a) => { args = a; return { count }; },
    findUnique: async () => row({ estado: 'RESUELTA', resolvedAt: new Date('2026-12-02T12:00:00.000Z'), resolvedBy: 'u9' })
  }));
  const done = await repo.updateStatus(3, 'EN_PROCESO', 'RESUELTA', 'u9');
  assert.equal(args.where.id, 3n);
  assert.equal(args.where.estado, 'EN_PROCESO');
  assert.ok(args.data.resolvedAt instanceof Date);
  assert.equal(args.data.resolvedBy, 'u9');
  assert.equal(done?.resolvedBy, 'u9');
  assert.equal(done?.resolvedAt, '2026-12-02T12:00:00.000Z');

  await repo.updateStatus(3, 'PENDIENTE', 'EN_PROCESO');
  assert.deepEqual(args.data, { estado: 'EN_PROCESO' }, 'sin resolver no toca resolvedAt/resolvedBy');
  count = 0;
  assert.equal(await repo.updateStatus(3, 'PENDIENTE', 'EN_PROCESO'), null);
});
