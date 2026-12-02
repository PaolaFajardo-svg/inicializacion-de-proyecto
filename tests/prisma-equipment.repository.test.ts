import test from 'node:test';
import assert from 'node:assert/strict';
import type { PrismaClient } from '@prisma/client';
import { PrismaEquipmentRepository } from '../src/repositories/prisma-equipment.repository';
import { DomainError } from '../src/errors/domain.error';

const row = (over: Record<string, unknown> = {}) => ({ id: 'e1', placaSena: 'PL-1', codigoActivo: 'ACT-1', tipo: 'COMPUTADOR', roomId: 'r1', estado: 'OPERATIVO', ...over });
const fake = (equipment: Record<string, (args: any) => unknown>) => ({ equipment }) as unknown as PrismaClient;
const code = (c: string) => Object.assign(new Error('e'), { code: c });

test('Equipos (Prisma) · create envía los 4 campos y deja el estado por defecto a la base', async () => {
  let received: any;
  const repo = new PrismaEquipmentRepository(fake({ create: async (a) => { received = a; return row(); } }));
  const e = await repo.create({ placaSena: 'PL-1', codigoActivo: 'ACT-1', tipo: 'COMPUTADOR', roomId: 'r1' });
  assert.deepEqual(received.data, { placaSena: 'PL-1', codigoActivo: 'ACT-1', tipo: 'COMPUTADOR', roomId: 'r1' });
  assert.equal(e.estado, 'OPERATIVO');
});

test('Equipos (Prisma) · create: P2002 → CONFLICT (placa/código) y P2003 → NOT_FOUND (ambiente)', async () => {
  const input = { placaSena: 'PL-1', codigoActivo: 'ACT-1', tipo: 'MOUSE' as const, roomId: 'r1' };
  const mk = (c: string) => new PrismaEquipmentRepository(fake({ create: async () => { throw code(c); } }));
  await assert.rejects(mk('P2002').create(input), (e: unknown) => e instanceof DomainError && e.code === 'CONFLICT');
  await assert.rejects(mk('P2003').create(input), (e: unknown) => e instanceof DomainError && e.code === 'NOT_FOUND');
});

test('Equipos (Prisma) · búsquedas sin distinguir mayúsculas, filtros y conteo por tipo', async () => {
  const calls: any[] = [];
  const repo = new PrismaEquipmentRepository(fake({
    findFirst: async (a) => { calls.push(a); return row(); },
    findMany: async (a) => { calls.push(a); return []; },
    count: async (a) => { calls.push(a); return 2; }
  }));
  await repo.findByPlacaSena('pl-1');
  assert.deepEqual(calls[0].where, { placaSena: { equals: 'pl-1', mode: 'insensitive' } });
  await repo.findByCodigoActivo('act-1');
  assert.deepEqual(calls[1].where, { codigoActivo: { equals: 'act-1', mode: 'insensitive' } });
  await repo.findAll({ roomId: 'r1', tipo: 'MOUSE' });
  assert.deepEqual(calls[2].where, { roomId: 'r1', estado: undefined, tipo: 'MOUSE' });
  assert.equal(await repo.countByRoom('r1', 'COMPUTADOR'), 2);
  assert.deepEqual(calls[3], { where: { roomId: 'r1', tipo: 'COMPUTADOR' } });
});

test('Equipos (Prisma) · update (datos, estado o traslado): P2025 → null, P2003 → NOT_FOUND', async () => {
  const mk = (err?: string) => new PrismaEquipmentRepository(fake({ update: async () => { if (err) throw code(err); return row({ roomId: 'r2' }); } }));
  assert.equal((await mk().update('e1', { roomId: 'r2' }))?.roomId, 'r2');
  assert.equal(await mk('P2025').update('e1', { estado: 'MANTENIMIENTO' }), null);
  await assert.rejects(mk('P2003').update('e1', { roomId: 'nope' }), (e: unknown) => e instanceof DomainError && e.code === 'NOT_FOUND');
});
