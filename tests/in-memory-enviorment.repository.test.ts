import test from 'node:test';
import assert from 'node:assert/strict';
import { InMemoryRoomRepository } from '../src/repositories/in-memory-enviorment.repository';

const base = { nombre: 'Sala 302 TI', bloque: 'B', capacidadPcs: 30, estado: 'OPERATIVO' as const };

test('Ambientes (memoria) · create, findById y copias', async () => {
  const repo = new InMemoryRoomRepository();
  const r = await repo.create(base);
  assert.match(r.id, /^[0-9a-f-]{36}$/);
  r.capacidadPcs = 1;
  assert.equal((await repo.findById(r.id))?.capacidadPcs, 30);
});

test('Ambientes (memoria) · findByNombre ignora mayúsculas; findAll filtra por estado y bloque', async () => {
  const repo = new InMemoryRoomRepository();
  await repo.create(base);
  await repo.create({ ...base, nombre: 'Sala 400', bloque: 'C', estado: 'MANTENIMIENTO' });
  assert.equal((await repo.findByNombre('sala 302 ti'))?.bloque, 'B');
  assert.equal(await repo.findByNombre('Sala 999'), null);
  assert.equal((await repo.findAll({ estado: 'MANTENIMIENTO' })).length, 1);
  assert.equal((await repo.findAll({ bloque: 'B' })).length, 1);
  assert.equal((await repo.findAll()).length, 2);
});

test('Ambientes (memoria) · update aplica cambios (incluido estado) y devuelve null si no existe', async () => {
  const repo = new InMemoryRoomRepository();
  const r = await repo.create(base);
  const upd = await repo.update(r.id, { capacidadPcs: 10, estado: 'INACTIVO' });
  assert.equal(upd?.capacidadPcs, 10);
  assert.equal(upd?.estado, 'INACTIVO');
  assert.equal(await repo.update('00000000-0000-4000-8000-000000000000', { bloque: 'Z' }), null);
});
