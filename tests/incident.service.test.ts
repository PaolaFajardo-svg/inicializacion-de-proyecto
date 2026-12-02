import test from 'node:test';
import assert from 'node:assert/strict';
import { IncidentService } from '../src/services/incident.service';
import { InMemoryIncidentRepository } from '../src/repositories/in-memory-incident.repository';
import { InMemoryEquipmentRepository } from '../src/repositories/in-memory-equipment.repository';
import { InMemoryUserRepository } from '../src/repositories/in-memory-user.repository';
import { DomainError } from '../src/errors/domain.error';

const rejectsWith = (p: Promise<unknown>, code: string) =>
  assert.rejects(p, (e: unknown) => e instanceof DomainError && e.code === code);
const ZERO = '00000000-0000-4000-8000-000000000000';
const setup = async () => {
  const users = new InMemoryUserRepository();
  const equipment = new InMemoryEquipmentRepository();
  const service = new IncidentService(new InMemoryIncidentRepository(), equipment, users);
  const guarda = await users.create({ email: 'g@sena.edu.co', nombre: 'Gil', rol: 'GUARDA' });
  const admin = await users.create({ email: 'a@sena.edu.co', nombre: 'Ana', rol: 'ADMIN' });
  const pc = await equipment.create({ placaSena: 'P1', codigoActivo: 'A1', tipo: 'COMPUTADOR', roomId: ZERO });
  const input = { equipmentId: pc.id, reportedBy: guarda.id, descripcion: ' No enciende ', prioridad: 'ALTA' as const };
  return { service, users, guarda, admin, pc, input };
};

test('Servicio de novedades · createIncident valida existencia y usuario activo', async () => {
  const { service, users, guarda, input } = await setup();
  const ok = await service.createIncident(input);
  assert.equal(ok.descripcion, 'No enciende');
  assert.equal(ok.estado, 'PENDIENTE');
  await rejectsWith(service.createIncident({ ...input, equipmentId: ZERO }), 'NOT_FOUND');
  await rejectsWith(service.createIncident({ ...input, reportedBy: ZERO }), 'NOT_FOUND');
  await rejectsWith(service.createIncident({ ...input, descripcion: '  ' }), 'VALIDATION_ERROR');
  await users.update(guarda.id, { activo: false });
  await rejectsWith(service.createIncident(input), 'CONFLICT');
});

test('Servicio de novedades · PENDIENTE → EN_PROCESO → RESUELTA, sin saltos, sin reabrir, con responsable', async () => {
  const { service, admin, input } = await setup();
  const inc = await service.createIncident(input);
  await rejectsWith(service.updateIncidentStatus(inc.id, { estado: 'RESUELTA', resolvedBy: admin.id }), 'CONFLICT');
  assert.equal((await service.updateIncidentStatus(inc.id, { estado: 'EN_PROCESO' })).estado, 'EN_PROCESO');
  await rejectsWith(service.updateIncidentStatus(inc.id, { estado: 'RESUELTA' }), 'VALIDATION_ERROR');
  await rejectsWith(service.updateIncidentStatus(inc.id, { estado: 'RESUELTA', resolvedBy: ZERO }), 'NOT_FOUND');
  const done = await service.updateIncidentStatus(inc.id, { estado: 'RESUELTA', resolvedBy: admin.id });
  assert.equal(done.resolvedBy, admin.id);
  assert.ok(done.resolvedAt);
  await rejectsWith(service.updateIncidentStatus(inc.id, { estado: 'EN_PROCESO' }), 'CONFLICT');
});

test('Servicio de novedades · detalle: id inválido, inexistente y filtros', async () => {
  const { service, input, pc } = await setup();
  await service.createIncident(input);
  await rejectsWith(service.getIncidentDetail(0), 'VALIDATION_ERROR');
  await rejectsWith(service.getIncidentDetail(99), 'NOT_FOUND');
  assert.equal((await service.getIncidents({ equipmentId: pc.id.toUpperCase() })).length, 1);
  assert.equal((await service.getIncidents({ estado: 'RESUELTA' })).length, 0);
});
