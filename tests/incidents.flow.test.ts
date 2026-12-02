import './env.memory';
import test from 'node:test';
import assert from 'node:assert/strict';
import { IncidentController } from '../src/controllers/incidents.controller';
import { UserController } from '../src/controllers/users.controller';
import { RoomController } from '../src/controllers/enviorments.controller';
import { EquipmentController } from '../src/controllers/equipments.controller';
import * as v from '../src/middlewares/validateIncident.middleware';
import * as vu from '../src/middlewares/validateUser.middleware';
import { send, ZERO } from './flow.helpers';

const ids: Record<string, any> = {};
const create = (body: unknown) => send([v.validateCreateIncidentPayload, IncidentController.createIncident], { method: 'POST', body });
const status = (id: number, body: unknown) => send([v.validateIncidentIdParam, v.validateIncidentStatusPayload, IncidentController.updateIncidentStatus], { method: 'PATCH', params: { id: String(id) }, body });

test('Novedades · prepara usuarios y un equipo (por los controladores)', async () => {
  ids.admin = (await send([UserController.createUser], { body: { email: 'admin@sena.edu.co', nombre: 'Admin', rol: 'ADMIN' } })).body.data.id;
  ids.guarda = (await send([UserController.createUser], { body: { email: 'guarda@sena.edu.co', nombre: 'Guarda', rol: 'GUARDA' } })).body.data.id;
  const room = await send([RoomController.createRoom], { body: { nombre: 'Sala 1', bloque: 'B', capacidadPcs: 2 } });
  const pc = await send([EquipmentController.createEquipment], { body: { placaSena: 'P1', codigoActivo: 'A1', tipo: 'COMPUTADOR', roomId: room.body.data.id } });
  ids.pc = pc.body.data.id;
  assert.equal(pc.statusCode, 201);
});

test('Novedades · POST /incidents → 201 PENDIENTE; inexistentes 404; prioridad 400; reportante inactivo 409', async () => {
  const ok = await create({ equipmentId: ids.pc, reportedBy: ids.guarda, descripcion: ' No enciende ', prioridad: 'ALTA' });
  assert.equal(ok.statusCode, 201);
  assert.equal(ok.body.data.estado, 'PENDIENTE');
  assert.equal(ok.body.data.descripcion, 'No enciende');
  ids.inc1 = ok.body.data.id;
  ids.inc2 = (await create({ equipmentId: ids.pc, reportedBy: ids.guarda, descripcion: 'Teclado sucio', prioridad: 'BAJA' })).body.data.id;
  assert.equal((await create({ equipmentId: ZERO, reportedBy: ids.guarda, descripcion: 'x', prioridad: 'BAJA' })).statusCode, 404);
  assert.equal((await create({ equipmentId: ids.pc, reportedBy: ZERO, descripcion: 'x', prioridad: 'BAJA' })).statusCode, 404);
  assert.equal((await create({ equipmentId: ids.pc, reportedBy: ids.guarda, descripcion: 'x', prioridad: 'URGENTE' })).statusCode, 400);
  await send([vu.validateUserIdParam, UserController.deleteUser], { params: { id: ids.guarda } });
  assert.equal((await create({ equipmentId: ids.pc, reportedBy: ids.guarda, descripcion: 'x', prioridad: 'BAJA' })).statusCode, 409, 'usuario inactivo');
});

test('Novedades · PATCH /:id con transiciones válidas, 409 al saltar o reabrir, 400 sin responsable', async () => {
  assert.equal((await status(ids.inc1, { estado: 'RESUELTA', resolvedBy: ids.admin })).statusCode, 409, 'no se salta EN_PROCESO');
  assert.equal((await status(ids.inc1, { estado: 'EN_PROCESO' })).body.data.estado, 'EN_PROCESO');
  assert.equal((await status(ids.inc1, { estado: 'RESUELTA' })).statusCode, 400, 'falta responsable');
  assert.equal((await status(ids.inc1, { estado: 'RESUELTA', resolvedBy: ZERO })).statusCode, 404);
  const done = await status(ids.inc1, { estado: 'RESUELTA', resolvedBy: ids.admin });
  assert.equal(done.statusCode, 200);
  assert.ok(done.body.data.resolvedAt);
  assert.equal(done.body.data.resolvedBy, ids.admin);
  assert.equal((await status(ids.inc1, { estado: 'EN_PROCESO' })).statusCode, 409, 'no se reabre');
  assert.equal((await status(999, { estado: 'EN_PROCESO' })).statusCode, 404);
});

test('Novedades · GET / (historial con filtros) y GET /:id', async () => {
  const history = (query: Record<string, unknown>) => send([v.validateIncidentQuery, IncidentController.getIncidentHistory], { query });
  assert.equal((await history({ estado: 'PENDIENTE' })).body.data.length, 1);
  assert.equal((await history({ equipmentId: ids.pc })).body.data.length, 2);
  assert.equal((await history({ prioridad: 'X' })).statusCode, 400);
  assert.equal((await send([v.validateIncidentIdParam, IncidentController.getIncidentById], { params: { id: ids.inc1 } })).statusCode, 200);
  assert.equal((await send([v.validateIncidentIdParam, IncidentController.getIncidentById], { params: { id: '0' } })).statusCode, 400);
});
