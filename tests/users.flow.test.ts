import './env.memory';
import test from 'node:test';
import assert from 'node:assert/strict';
import { UserController } from '../src/controllers/users.controller';
import * as v from '../src/middlewares/validateUser.middleware';
import { send, ZERO } from './flow.helpers';

const ids: Record<string, string> = {};
const create = [v.validateCreateUserPayload, UserController.createUser];
const byId = (...h: any[]) => [v.validateUserIdParam, ...h];

test('Usuarios · crear admin, guarda e instructor → 201 (correo normalizado, activos)', async () => {
  for (const [key, email, rol] of [['admin', 'Admin@SENA.edu.co', 'ADMIN'], ['guarda', 'guarda@sena.edu.co', 'GUARDA'], ['instructor', 'carlos@sena.edu.co', 'INSTRUCTOR']]) {
    const r = await send(create, { method: 'POST', body: { email, nombre: ` Usuario ${key} `, rol } });
    assert.equal(r.statusCode, 201);
    assert.equal(r.body.data.email, email.toLowerCase());
    assert.equal(r.body.data.nombre, `Usuario ${key}`);
    ids[key] = r.body.data.id;
  }
});

test('Usuarios · correo duplicado → 409; datos inválidos → 400 (middleware)', async () => {
  assert.equal((await send(create, { body: { email: 'ADMIN@sena.edu.co', nombre: 'Otro', rol: 'ADMIN' } })).statusCode, 409);
  for (const body of [{ email: 'x', nombre: 'A', rol: 'ADMIN' }, { email: 'a@b.co', nombre: 'A', rol: 'DIRECTOR' }, null]) {
    assert.equal((await send(create, { body })).statusCode, 400);
  }
});

test('Usuarios · GET /search con filtros y GET /:id (200, 404, 400)', async () => {
  const search = (query: Record<string, unknown>) => send([v.validateUserQuery, UserController.getUsersByFilter], { query });
  assert.equal((await search({})).body.data.length, 3);
  assert.equal((await search({ rol: 'GUARDA' })).body.data.length, 1);
  assert.equal((await search({ rol: 'X' })).statusCode, 400);
  assert.equal((await send(byId(UserController.getUserById), { params: { id: ids.admin } })).statusCode, 200);
  assert.equal((await send(byId(UserController.getUserById), { params: { id: ZERO } })).statusCode, 404);
  assert.equal((await send(byId(UserController.getUserById), { params: { id: 'abc' } })).statusCode, 400);
});

test('Usuarios · PATCH /:id: nombre 200, correo ajeno 409, vacío o rol 400', async () => {
  const patch = (body: unknown) => send(byId(v.validateUpdateUserPayload, UserController.updateUser), { method: 'PATCH', params: { id: ids.guarda }, body });
  const ok = await patch({ nombre: 'Laura Gómez' });
  assert.equal(ok.statusCode, 200);
  assert.equal(ok.body.data.nombre, 'Laura Gómez');
  assert.equal((await patch({ email: 'admin@sena.edu.co' })).statusCode, 409);
  assert.equal((await patch({})).statusCode, 400);
  assert.equal((await patch({ rol: 'ADMIN' })).statusCode, 400, 'el rol no se edita por HTTP');
});

test('Usuarios · DELETE /:id desactiva (eliminación lógica) y el usuario sigue existiendo', async () => {
  const del = await send(byId(UserController.deleteUser), { method: 'DELETE', params: { id: ids.instructor } });
  assert.equal(del.statusCode, 200);
  assert.equal(del.body.data.activo, false);
  const still = await send(byId(UserController.getUserById), { params: { id: ids.instructor } });
  assert.equal(still.body.data.activo, false);
  assert.equal((await send([v.validateUserQuery, UserController.getUsersByFilter], { query: { activo: 'false' } })).body.data.length, 1);
  assert.equal((await send(byId(UserController.deleteUser), { params: { id: ZERO } })).statusCode, 404);
  const re = await send(byId(v.validateUpdateUserPayload, UserController.updateUser), { params: { id: ids.instructor }, body: { activo: true } });
  assert.equal(re.body.data.activo, true);
});
