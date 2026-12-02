import test from 'node:test';
import assert from 'node:assert/strict';
import type { PrismaClient } from '@prisma/client';
import { PrismaUserRepository } from '../src/repositories/prisma-user.repository';
import { DomainError } from '../src/errors/domain.error';

const row = (over: Record<string, unknown> = {}) => ({
  id: 'u1', email: 'a@sena.edu.co', nombre: 'Ana', rol: 'ADMIN', activo: true, createdAt: new Date('2026-12-02T10:00:00.000Z'), ...over
});
const fake = (user: Record<string, (args: any) => unknown>) => ({ user }) as unknown as PrismaClient;

test('Usuarios (Prisma) · create y mapeo de fila a dominio (fecha ISO)', async () => {
  let received: any;
  const repo = new PrismaUserRepository(fake({ create: async (a) => { received = a; return row(); } }));
  const u = await repo.create({ email: 'a@sena.edu.co', nombre: 'Ana', rol: 'ADMIN' });
  assert.deepEqual(received, { data: { email: 'a@sena.edu.co', nombre: 'Ana', rol: 'ADMIN' } });
  assert.equal(u.createdAt, '2026-12-02T10:00:00.000Z');
  assert.equal(u.activo, true);
});

test('Usuarios (Prisma) · correo repetido (P2002) → CONFLICT', async () => {
  const repo = new PrismaUserRepository(fake({ create: async () => { throw Object.assign(new Error('u'), { code: 'P2002' }); } }));
  await assert.rejects(repo.create({ email: 'a@sena.edu.co', nombre: 'Ana', rol: 'ADMIN' }), (e: unknown) => e instanceof DomainError && e.code === 'CONFLICT');
});

test('Usuarios (Prisma) · findAll filtra por rol/activo; findById y findByEmail devuelven null si no hay fila', async () => {
  const calls: any[] = [];
  const repo = new PrismaUserRepository(fake({
    findMany: async (a) => { calls.push(a); return [row()]; },
    findUnique: async (a) => { calls.push(a); return a.where.id === 'u1' ? row() : null; }
  }));
  await repo.findAll({ rol: 'GUARDA', activo: false });
  assert.deepEqual(calls[0].where, { rol: 'GUARDA', activo: false });
  assert.ok(await repo.findById('u1'));
  assert.equal(await repo.findById('nope'), null);
  assert.equal(await repo.findByEmail('x@sena.edu.co'), null);
  assert.deepEqual(calls[3].where, { email: 'x@sena.edu.co' });
});

test('Usuarios (Prisma) · update: P2025 → null, P2002 → CONFLICT, éxito devuelve el usuario', async () => {
  const mk = (err?: string) => new PrismaUserRepository(fake({ update: async () => { if (err) throw Object.assign(new Error('e'), { code: err }); return row({ nombre: 'Nueva' }); } }));
  assert.equal((await mk().update('u1', { nombre: 'Nueva' }))?.nombre, 'Nueva');
  assert.equal(await mk('P2025').update('u1', { nombre: 'x' }), null);
  await assert.rejects(mk('P2002').update('u1', { email: 'x@sena.edu.co' }), (e: unknown) => e instanceof DomainError && e.code === 'CONFLICT');
});
