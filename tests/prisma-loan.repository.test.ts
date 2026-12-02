import test from 'node:test';
import assert from 'node:assert/strict';
import type { PrismaClient } from '@prisma/client';
import { PrismaLoanRepository } from '../src/repositories/prisma-loan.repository';
import { DomainError } from '../src/errors/domain.error';

// Cliente falso: comprueba cómo el repositorio arma las consultas y traduce las filas. No usa PostgreSQL.
const row = (over: Record<string, unknown> = {}) => ({
  id: 7n, roomId: 'r', instructorId: 'i', guardaId: 'g', numeroPc: 3, estado: 'PENDIENTE_APROBACION',
  createdAt: new Date('2026-12-02T10:00:00.000Z'), acceptedAt: null, ...over
});
const fake = (loan: Record<string, (args: any) => unknown>) => ({ loan }) as unknown as PrismaClient;

test('Préstamos (Prisma) · create envía solo los 4 campos y convierte BigInt y fechas', async () => {
  let received: any;
  const repo = new PrismaLoanRepository(fake({ create: async (args) => { received = args; return row(); } }));
  const loan = await repo.create({ roomId: 'r', instructorId: 'i', guardaId: 'g', numeroPc: 3 });
  assert.deepEqual(received, { data: { roomId: 'r', instructorId: 'i', guardaId: 'g', numeroPc: 3 } });
  assert.equal(loan.id, 7);
  assert.equal(typeof loan.id, 'number');
  assert.equal(loan.createdAt, '2026-12-02T10:00:00.000Z');
  assert.equal(loan.acceptedAt, null);
});

test('Préstamos (Prisma) · clave foránea inexistente (P2003) → NOT_FOUND; otros errores se relanzan', async () => {
  const input = { roomId: 'r', instructorId: 'i', guardaId: 'g', numeroPc: 1 };
  const fk = new PrismaLoanRepository(fake({ create: async () => { throw Object.assign(new Error('fk'), { code: 'P2003' }); } }));
  await assert.rejects(fk.create(input), (e: unknown) => e instanceof DomainError && e.code === 'NOT_FOUND');
  const down = new Error('sin conexión');
  const broken = new PrismaLoanRepository(fake({ create: async () => { throw down; } }));
  await assert.rejects(broken.create(input), (e: unknown) => e === down);
});

test('Préstamos (Prisma) · findAll filtra por roomId y findById usa BigInt', async () => {
  const calls: any[] = [];
  const repo = new PrismaLoanRepository(fake({
    findMany: async (args) => { calls.push(args); return [row(), row({ id: 8n })]; },
    findUnique: async (args) => { calls.push(args); return args.where.id === 7n ? row() : null; }
  }));
  assert.equal((await repo.findAll({ roomId: 'r' })).length, 2);
  assert.deepEqual(calls[0], { where: { roomId: 'r' }, orderBy: { id: 'asc' } });
  await repo.findAll();
  assert.equal(calls[1].where, undefined);
  assert.equal((await repo.findById(7))?.id, 7);
  assert.equal(calls[2].where.id, 7n);
  assert.equal(await repo.findById(99), null);
});

test('Préstamos (Prisma) · updateStatus es condicional por estado esperado y devuelve null si no coincidió', async () => {
  let args: any;
  let count = 1;
  const repo = new PrismaLoanRepository(fake({
    updateMany: async (a) => { args = a; return { count }; },
    findUnique: async () => row({ estado: 'APROBADO_Y_FIRMADO', acceptedAt: new Date('2026-12-02T11:00:00.000Z') })
  }));
  const ok = await repo.updateStatus(7, 'PENDIENTE_APROBACION', 'APROBADO_Y_FIRMADO');
  assert.equal(args.where.id, 7n);
  assert.equal(args.where.estado, 'PENDIENTE_APROBACION');
  assert.ok(args.data.acceptedAt instanceof Date);
  assert.equal(ok?.estado, 'APROBADO_Y_FIRMADO');
  assert.equal(ok?.acceptedAt, '2026-12-02T11:00:00.000Z');
  count = 0;
  assert.equal(await repo.updateStatus(7, 'PENDIENTE_APROBACION', 'APROBADO_Y_FIRMADO'), null);
});

test('Préstamos (Prisma) · un estado desconocido en la base falla con un error claro', async () => {
  const repo = new PrismaLoanRepository(fake({ findUnique: async () => row({ estado: 'RARO' }) }));
  await assert.rejects(repo.findById(7), /Estado de préstamo no reconocido/);
});
