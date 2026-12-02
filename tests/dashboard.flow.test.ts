import './env.memory';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DashboardController } from '../src/controllers/dashboard.controller';
import { UserController } from '../src/controllers/users.controller';
import { RoomController } from '../src/controllers/enviorments.controller';
import { EquipmentController } from '../src/controllers/equipments.controller';
import { LoanController } from '../src/controllers/loan.controller';
import { IncidentController } from '../src/controllers/incidents.controller';
import { validateDashboardRoomIdParam } from '../src/middlewares/validateDashboard.middleware';
import { send, ZERO } from './flow.helpers';

const ids: Record<string, any> = {};
const data = async (chain: any[], body: unknown, params: Record<string, string> = {}) => (await send(chain, { body, params })).body.data;

test('Panel · prepara datos por los controladores (usuarios, ambientes, equipos, préstamos y novedades)', async () => {
  ids.admin = (await data([UserController.createUser], { email: 'admin@sena.edu.co', nombre: 'Admin', rol: 'ADMIN' })).id;
  ids.guarda = (await data([UserController.createUser], { email: 'guarda@sena.edu.co', nombre: 'Guarda', rol: 'GUARDA' })).id;
  ids.inst = (await data([UserController.createUser], { email: 'carlos@sena.edu.co', nombre: 'Carlos', rol: 'INSTRUCTOR' })).id;
  ids.room = (await data([RoomController.createRoom], { nombre: 'Sala 1', bloque: 'B', capacidadPcs: 3 })).id;
  ids.room2 = (await data([RoomController.createRoom], { nombre: 'Sala 2', bloque: 'B', capacidadPcs: 5 })).id;
  await data([RoomController.createRoom], { nombre: 'Sala 3', bloque: 'C', capacidadPcs: 1, estado: 'MANTENIMIENTO' });
  const eq = (n: number, tipo: string, roomId: string) => data([EquipmentController.createEquipment], { placaSena: 'P' + n, codigoActivo: 'A' + n, tipo, roomId });
  ids.pc1 = (await eq(1, 'COMPUTADOR', ids.room)).id;
  ids.pc2 = (await eq(2, 'COMPUTADOR', ids.room)).id;
  ids.mouse = (await eq(3, 'MOUSE', ids.room)).id;
  await data([EquipmentController.updateEquipment], { roomId: ids.room2 }, { id: ids.pc1 });
  await data([EquipmentController.updateEquipment], { estado: 'FUERA_DE_SERVICIO' }, { id: ids.mouse });
  const loan = { roomId: ids.room, instructorId: ids.inst, guardaId: ids.guarda, numeroPc: 1 };
  await data([LoanController.createLoan], loan);
  await data([LoanController.createLoan], loan);
  await send([LoanController.acceptLoanInventory], { params: { id: '1' } });
  const inc = (descripcion: string, prioridad: string) => data([IncidentController.createIncident], { equipmentId: ids.pc2, reportedBy: ids.guarda, descripcion, prioridad });
  const i1 = await inc('No enciende', 'ALTA');
  await inc('Teclado sucio', 'BAJA');
  await data([IncidentController.updateIncidentStatus], { estado: 'EN_PROCESO' }, { id: String(i1.id) });
  await data([IncidentController.updateIncidentStatus], { estado: 'RESUELTA', resolvedBy: ids.admin }, { id: String(i1.id) });
});

test('Panel · GET /summary coherente con los datos creados', async () => {
  const r = await send([DashboardController.getSummary]);
  assert.equal(r.statusCode, 200);
  const d = r.body.data;
  assert.deepEqual(d.users.porRol, { ADMIN: 1, GUARDA: 1, INSTRUCTOR: 1 });
  assert.equal(d.users.activos, 3);
  assert.deepEqual(d.rooms.porEstado, { OPERATIVO: 2, MANTENIMIENTO: 1, INACTIVO: 0 });
  assert.equal(d.equipment.total, 3);
  assert.equal(d.equipment.porTipo.COMPUTADOR, 2);
  assert.equal(d.equipment.porEstado.FUERA_DE_SERVICIO, 1);
  assert.equal(d.loans.total, 2);
  assert.equal(d.loans.creadosHoy, 2);
  assert.equal(d.loans.pendientesDeAprobacion, 1);
  assert.deepEqual(d.incidents.porEstado, { PENDIENTE: 1, EN_PROCESO: 0, RESUELTA: 1 });
  assert.equal(d.incidents.abiertas, 1);
});

test('Panel · GET /enviorments/:id (ocupación, préstamos, novedades) y GET /incidents; ids inválidos', async () => {
  const room = await send([validateDashboardRoomIdParam, DashboardController.getRoomDashboard], { params: { id: ids.room } });
  assert.equal(room.statusCode, 200);
  assert.equal(room.body.data.computadores.instalados, 1);
  assert.equal(room.body.data.computadores.ocupacionPorcentaje, 33);
  assert.equal(room.body.data.prestamos.total, 2);
  assert.equal(room.body.data.novedadesAbiertas, 1);
  assert.equal((await send([validateDashboardRoomIdParam, DashboardController.getRoomDashboard], { params: { id: ZERO } })).statusCode, 404);
  assert.equal((await send([validateDashboardRoomIdParam, DashboardController.getRoomDashboard], { params: { id: '1' } })).statusCode, 400);
  const inc = await send([DashboardController.getIncidentsDashboard]);
  assert.equal(inc.body.data.abiertasOrdenadas.length, 1);
  assert.equal(inc.body.data.porPrioridad.ALTA, 1);
});
