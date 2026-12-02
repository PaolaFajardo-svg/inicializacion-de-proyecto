import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomService } from '../src/services/enviorment.service';
import { InMemoryRoomRepository } from '../src/repositories/in-memory-enviorment.repository';
import { InMemoryEquipmentRepository } from '../src/repositories/in-memory-equipment.repository';
import { DomainError } from '../src/errors/domain.error';

const rejectsWith = (p: Promise<unknown>, code: string) =>
  assert.rejects(p, (e: unknown) => e instanceof DomainError && e.code === code);
const setup = () => {
  const equipment = new InMemoryEquipmentRepository();
  return { equipment, service: new RoomService(new InMemoryRoomRepository(), equipment) };
};

test('Servicio de ambientes · createRoom normaliza, usa OPERATIVO por defecto y valida capacidad', async () => {
  const { service } = setup();
  const r = await service.createRoom({ nombre: '  Sala 302 TI ', bloque: ' B ', capacidadPcs: 30 });
  assert.equal(r.nombre, 'Sala 302 TI');
  assert.equal(r.bloque, 'B');
  assert.equal(r.estado, 'OPERATIVO');
  for (const n of [-1, 2.5]) await rejectsWith(service.createRoom({ nombre: 'X' + n, bloque: 'B', capacidadPcs: n }), 'VALIDATION_ERROR');
  await rejectsWith(service.createRoom({ nombre: ' ', bloque: 'B', capacidadPcs: 1 }), 'VALIDATION_ERROR');
});

test('Servicio de ambientes · nombre repetido (sin distinguir mayúsculas) → CONFLICT; getRoomDetail NOT_FOUND', async () => {
  const { service } = setup();
  await service.createRoom({ nombre: 'Sala 1', bloque: 'B', capacidadPcs: 1 });
  await rejectsWith(service.createRoom({ nombre: 'sala 1', bloque: 'C', capacidadPcs: 1 }), 'CONFLICT');
  await rejectsWith(service.getRoomDetail('00000000-0000-4000-8000-000000000000'), 'NOT_FOUND');
});

test('Servicio de ambientes · updateRoom: no baja la capacidad de los computadores instalados; sí cambia estado', async () => {
  const { service, equipment } = setup();
  const r = await service.createRoom({ nombre: 'Sala 1', bloque: 'B', capacidadPcs: 3 });
  for (const i of [1, 2]) await equipment.create({ placaSena: 'P' + i, codigoActivo: 'A' + i, tipo: 'COMPUTADOR', roomId: r.id });
  await equipment.create({ placaSena: 'M1', codigoActivo: 'AM1', tipo: 'MOUSE', roomId: r.id });
  await rejectsWith(service.updateRoom(r.id, { capacidadPcs: 1 }), 'CONFLICT');
  assert.equal((await service.updateRoom(r.id, { capacidadPcs: 2 })).capacidadPcs, 2, 'los periféricos no cuentan');
  assert.equal((await service.updateRoom(r.id, { estado: 'MANTENIMIENTO' })).estado, 'MANTENIMIENTO');
  await rejectsWith(service.updateRoom(r.id, {}), 'VALIDATION_ERROR');
});
