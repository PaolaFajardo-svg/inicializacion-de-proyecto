import test from 'node:test';
import assert from 'node:assert/strict';
import { UserService } from '../src/services/user.service';
import { InMemoryUserRepository } from '../src/repositories/in-memory-user.repository';
import { DomainError } from '../src/errors/domain.error';

const rejectsWith = (p: Promise<unknown>, code: string) =>
  assert.rejects(p, (e: unknown) => e instanceof DomainError && e.code === code);
const newService = () => new UserService(new InMemoryUserRepository());
const ana = { email: ' Ana@SENA.edu.co ', nombre: '  Ana Pérez ', rol: 'ADMIN' as const };

test('Servicio de usuarios · createUser normaliza correo y nombre y deja al usuario activo', async () => {
  const u = await newService().createUser(ana);
  assert.equal(u.email, 'ana@sena.edu.co');
  assert.equal(u.nombre, 'Ana Pérez');
  assert.equal(u.activo, true);
});

test('Servicio de usuarios · correo repetido (otra capitalización) → CONFLICT; nombre vacío → VALIDATION_ERROR', async () => {
  const s = newService();
  await s.createUser(ana);
  await rejectsWith(s.createUser({ ...ana, email: 'ANA@sena.edu.co' }), 'CONFLICT');
  await rejectsWith(s.createUser({ email: 'x@sena.edu.co', nombre: '   ', rol: 'GUARDA' }), 'VALIDATION_ERROR');
});

test('Servicio de usuarios · updateUser: cambia datos, detecta correo ajeno, rechaza vacío y NOT_FOUND', async () => {
  const s = newService();
  const a = await s.createUser(ana);
  const b = await s.createUser({ email: 'b@sena.edu.co', nombre: 'Beto', rol: 'GUARDA' });
  assert.equal((await s.updateUser(a.id, { nombre: 'Ana M.' })).nombre, 'Ana M.');
  assert.equal((await s.updateUser(a.id, { email: 'ana@sena.edu.co' })).email, 'ana@sena.edu.co', 'mismo correo propio no es conflicto');
  await rejectsWith(s.updateUser(a.id, { email: b.email }), 'CONFLICT');
  await rejectsWith(s.updateUser(a.id, {}), 'VALIDATION_ERROR');
  await rejectsWith(s.updateUser('00000000-0000-4000-8000-000000000000', { nombre: 'x' }), 'NOT_FOUND');
});

test('Servicio de usuarios · deactivateUser es lógica e idempotente; getUsers filtra', async () => {
  const s = newService();
  const a = await s.createUser(ana);
  assert.equal((await s.deactivateUser(a.id)).activo, false);
  assert.equal((await s.deactivateUser(a.id)).activo, false);
  assert.equal((await s.getUsers({ activo: false })).length, 1);
  assert.equal((await s.getUsers({ activo: true })).length, 0);
  assert.equal((await s.updateUser(a.id, { activo: true })).activo, true);
});
