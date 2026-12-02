import test from 'node:test';
import assert from 'node:assert/strict';
import { EquipmentService } from '../src/services/equipment.service';
import { InMemoryEquipmentRepository } from '../src/repositories/in-memory-equipment.repository';
import { InMemoryRoomRepository } from '../src/repositories/in-memory-enviorment.repository';
import { DomainError } from '../src/errors/domain.error';

const rejectsWith = (p: Promise<unknown>, code: string) =>
  assert.rejects(p, (e: unknown) => e instanceof DomainError && e.code === code);
const setup = async () => {
  const rooms = new InMemoryRoomRepository();
  const service = new EquipmentService(new InMemoryEquipmentRepository(), rooms);
  const room = await rooms.create({ nombre: 'Sala 1', bloque: 'B', capacidadPcs: 1, estado: 'OPERATIVO' });
  const other = await rooms.create({ nombre: 'Sala 2', bloque: 'B', capacidadPcs: 2, estado: 'OPERATIVO' });
  const mant = await rooms.create({ nombre: 'Sala 3', bloque: 'B', capacidadPcs: 2, estado: 'MANTENIMIENTO' });
  return { service, room, other, mant };
};
const pc = (roomId: string, n = 1) => ({ placaSena: 'PL-' + n, codigoActivo: 'ACT-' + n, tipo: 'COMPUTADOR' as const, roomId });

test('Servicio de equipos · createEquipment respeta la capacidad de computadores (los periféricos no cuentan)', async () => {
  const { service, room } = await setup();
  await service.createEquipment(pc(room.id));
  await rejectsWith(service.createEquipment(pc(room.id, 2)), 'CONFLICT');
  const mouse = await service.createEquipment({ placaSena: 'M1', codigoActivo: 'AM1', tipo: 'MOUSE', roomId: room.id });
  assert.equal(mouse.estado, 'OPERATIVO');
});

test('Servicio de equipos · placa/código repetidos, ambiente inexistente o no operativo', async () => {
  const { service, room, other, mant } = await setup();
  await service.createEquipment(pc(room.id));
  await rejectsWith(service.createEquipment({ ...pc(other.id, 2), placaSena: 'pl-1' }), 'CONFLICT');
  await rejectsWith(service.createEquipment({ ...pc(other.id, 2), codigoActivo: 'act-1' }), 'CONFLICT');
  await rejectsWith(service.createEquipment(pc('00000000-0000-4000-8000-000000000000', 5)), 'NOT_FOUND');
  await rejectsWith(service.createEquipment(pc(mant.id, 6)), 'CONFLICT');
});

test('Servicio de equipos · updateEquipment: traslado con sus reglas, estado y datos', async () => {
  const { service, room, other, mant } = await setup();
  const e = await service.createEquipment(pc(room.id));
  assert.equal((await service.updateEquipment(e.id, { roomId: room.id.toUpperCase() })).roomId, room.id, 'mismo ambiente: no hace nada');
  await rejectsWith(service.updateEquipment(e.id, { roomId: mant.id }), 'CONFLICT');
  await rejectsWith(service.updateEquipment(e.id, { roomId: '00000000-0000-4000-8000-000000000000' }), 'NOT_FOUND');
  assert.equal((await service.updateEquipment(e.id, { roomId: other.id })).roomId, other.id);
  assert.equal((await service.updateEquipment(e.id, { estado: 'FUERA_DE_SERVICIO' })).estado, 'FUERA_DE_SERVICIO');
  await rejectsWith(service.updateEquipment(e.id, { roomId: room.id }), 'CONFLICT');
  await rejectsWith(service.updateEquipment(e.id, {}), 'VALIDATION_ERROR');
  await rejectsWith(service.updateEquipment('00000000-0000-4000-8000-000000000000', { tipo: 'MOUSE' }), 'NOT_FOUND');
});

test('Servicio de equipos · convertir un equipo en COMPUTADOR también exige cupo', async () => {
  const { service, room } = await setup();
  await service.createEquipment(pc(room.id));
  const mouse = await service.createEquipment({ placaSena: 'M1', codigoActivo: 'AM1', tipo: 'MOUSE', roomId: room.id });
  await rejectsWith(service.updateEquipment(mouse.id, { tipo: 'COMPUTADOR' }), 'CONFLICT');
});
