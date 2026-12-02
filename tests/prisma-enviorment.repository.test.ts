import test from 'node:test';
import assert from 'node:assert/strict';
import type { PrismaClient } from '@prisma/client';
import { PrismaRoomRepository } from '../src/repositories/prisma-enviorment.repository';
import { DomainError } from '../src/errors/domain.error';

const row = (over: Record<string, unknown> = {}) => ({ id: 'r1', nombre: 'Sala 302 TI', bloque: 'B', capacidadPcs: 30, estado: 'OPERATIVO', ...over });
const fake = (room: Record<string, (args: any) => unknown>) => ({ room }) as unknown as PrismaClient;

test('Ambientes (Prisma) · create envía los campos del ambiente y mapea la fila', async () => {
  let received: any;
  const repo = new PrismaRoomRepository(fake({ create: async (a) => { received = a; return row(); } }));
  const room = await repo.create({ nombre: 'Sala 302 TI', bloque: 'B', capacidadPcs: 30, estado: 'OPERATIVO' });
  assert.deepEqual(received.data, { nombre: 'Sala 302 TI', bloque: 'B', capacidadPcs: 30, estado: 'OPERATIVO' });
  assert.equal(room.capacidadPcs, 30);
});

test('Ambientes (Prisma) · findByNombre usa comparación insensible a mayúsculas y findAll filtra', async () => {
  const calls: any[] = [];
  const repo = new PrismaRoomRepository(fake({
    findFirst: async (a) => { calls.push(a); return null; },
    findMany: async (a) => { calls.push(a); return [row()]; }
  }));
  assert.equal(await repo.findByNombre('sala 302 ti'), null);
  assert.deepEqual(calls[0].where, { nombre: { equals: 'sala 302 ti', mode: 'insensitive' } });
  await repo.findAll({ estado: 'MANTENIMIENTO', bloque: 'C' });
  assert.deepEqual(calls[1].where, { estado: 'MANTENIMIENTO', bloque: 'C' });
});

test('Ambientes (Prisma) · update: P2025 → null, P2002 → CONFLICT; nombre repetido en create → CONFLICT', async () => {
  const upd = (err?: string) => new PrismaRoomRepository(fake({ update: async () => { if (err) throw Object.assign(new Error('e'), { code: err }); return row({ estado: 'INACTIVO' }); } }));
  assert.equal((await upd().update('r1', { estado: 'INACTIVO' }))?.estado, 'INACTIVO');
  assert.equal(await upd('P2025').update('r1', { bloque: 'Z' }), null);
  await assert.rejects(upd('P2002').update('r1', { nombre: 'Otra' }), (e: unknown) => e instanceof DomainError && e.code === 'CONFLICT');
  const dup = new PrismaRoomRepository(fake({ create: async () => { throw Object.assign(new Error('e'), { code: 'P2002' }); } }));
  await assert.rejects(dup.create({ nombre: 'x', bloque: 'B', capacidadPcs: 1, estado: 'OPERATIVO' }), (e: unknown) => e instanceof DomainError && e.code === 'CONFLICT');
});
