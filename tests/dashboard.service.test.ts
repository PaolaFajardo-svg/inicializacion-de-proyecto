import test from 'node:test';
import assert from 'node:assert/strict';
import { DashboardService } from '../src/services/dashboard.service';
import { InMemoryUserRepository } from '../src/repositories/in-memory-user.repository';
import { InMemoryRoomRepository } from '../src/repositories/in-memory-enviorment.repository';
import { InMemoryEquipmentRepository } from '../src/repositories/in-memory-equipment.repository';
import { InMemoryLoanRepository } from '../src/repositories/in-memory-loan.repository';
import { InMemoryIncidentRepository } from '../src/repositories/in-memory-incident.repository';
import { DomainError } from '../src/errors/domain.error';

const build = () => {
  const r = { users: new InMemoryUserRepository(), rooms: new InMemoryRoomRepository(), equipment: new InMemoryEquipmentRepository(), loans: new InMemoryLoanRepository(), incidents: new InMemoryIncidentRepository() };
  return { r, service: new DashboardService(r.users, r.rooms, r.equipment, r.loans, r.incidents) };
};

test('Panel · con datos vacíos devuelve ceros en todos los catálogos (no omite claves)', async () => {
  const { service } = build();
  const s = await service.getSummary();
  assert.equal(s.users.total, 0);
  assert.deepEqual(s.users.porRol, { ADMIN: 0, GUARDA: 0, INSTRUCTOR: 0 });
  assert.deepEqual(s.incidents.porEstado, { PENDIENTE: 0, EN_PROCESO: 0, RESUELTA: 0 });
  assert.equal(s.loans.pendientesDeAprobacion, 0);
});

test('Panel · ocupación por ambiente: 0 capacidad → null y NOT_FOUND si no existe', async () => {
  const { r, service } = build();
  const room = await r.rooms.create({ nombre: 'S', bloque: 'B', capacidadPcs: 0, estado: 'OPERATIVO' });
  assert.equal((await service.getRoomDashboard(room.id)).computadores.ocupacionPorcentaje, null);
  await assert.rejects(service.getRoomDashboard('00000000-0000-4000-8000-000000000000'), (e: unknown) => e instanceof DomainError && e.code === 'NOT_FOUND');
});

test('Panel · novedades abiertas ordenadas por prioridad (ALTA primero) y luego por antigüedad', async () => {
  const { r, service } = build();
  const ID = 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44';
  await r.incidents.create({ equipmentId: ID, reportedBy: ID, descripcion: 'a', prioridad: 'BAJA' });
  await r.incidents.create({ equipmentId: ID, reportedBy: ID, descripcion: 'b', prioridad: 'ALTA' });
  const c = await r.incidents.create({ equipmentId: ID, reportedBy: ID, descripcion: 'c', prioridad: 'MEDIA' });
  await r.incidents.updateStatus(c.id, 'PENDIENTE', 'EN_PROCESO');
  const d = await service.getIncidentsDashboard();
  assert.deepEqual(d.abiertasOrdenadas.map((i) => i.prioridad), ['ALTA', 'MEDIA', 'BAJA']);
});
