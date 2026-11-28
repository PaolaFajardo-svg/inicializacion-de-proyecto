import test from 'node:test';
import assert from 'node:assert/strict';
import { InMemoryUserRepository } from '../src/repositories/in-memory-user.repository';

test('Usuarios (memoria) · create genera UUID, activo true y fecha; devuelve copias', async () => {
  const repo = new InMemoryUserRepository();
  const u = await repo.create({ email: 'a@sena.edu.co', nombre: 'Ana', rol: 'ADMIN' });
  assert.match(u.id, /^[0-9a-f-]{36}$/);
  assert.equal(u.activo, true);
  u.nombre = 'Cambiado';
  assert.equal((await repo.findById(u.id))?.nombre, 'Ana');
});

test('Usuarios (memoria) · findAll filtra por rol y activo; findByEmail y findById', async () => {
  const repo = new InMemoryUserRepository();
  const a = await repo.create({ email: 'a@sena.edu.co', nombre: 'Ana', rol: 'ADMIN' });
  await repo.create({ email: 'g@sena.edu.co', nombre: 'Gil', rol: 'GUARDA' });
  await repo.update(a.id, { activo: false });
  assert.equal((await repo.findAll({ rol: 'GUARDA' })).length, 1);
  assert.equal((await repo.findAll({ activo: false })).length, 1);
  assert.equal((await repo.findAll()).length, 2);
  assert.equal((await repo.findByEmail('g@sena.edu.co'))?.nombre, 'Gil');
  assert.equal(await repo.findByEmail('nadie@sena.edu.co'), null);
  assert.equal(await repo.findById('00000000-0000-4000-8000-000000000000'), null);
});

test('Usuarios (memoria) · update aplica cambios parciales y devuelve null si no existe', async () => {
  const repo = new InMemoryUserRepository();
  const u = await repo.create({ email: 'a@sena.edu.co', nombre: 'Ana', rol: 'ADMIN' });
  const upd = await repo.update(u.id, { nombre: 'Ana María' });
  assert.equal(upd?.nombre, 'Ana María');
  assert.equal(upd?.email, 'a@sena.edu.co');
  assert.equal(await repo.update('00000000-0000-4000-8000-000000000000', { nombre: 'x' }), null);
});
