import test from 'node:test';
import assert from 'node:assert/strict';
import { InMemoryEquipmentRepository } from '../src/repositories/in-memory-equipment.repository';

const ROOM = 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44';
const OTHER = 'a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const pc = { placaSena: 'PL-001', codigoActivo: 'ACT-001', tipo: 'COMPUTADOR' as const, roomId: ROOM };

test('Equipos (memoria) · create deja el equipo OPERATIVO y devuelve copias', async () => {
  const repo = new InMemoryEquipmentRepository();
  const e = await repo.create(pc);
  assert.equal(e.estado, 'OPERATIVO');
  e.estado = 'MANTENIMIENTO';
  assert.equal((await repo.findById(e.id))?.estado, 'OPERATIVO');
});

test('Equipos (memoria) · busca por placa y código sin distinguir mayúsculas; filtros de findAll', async () => {
  const repo = new InMemoryEquipmentRepository();
  await repo.create(pc);
  await repo.create({ placaSena: 'PL-002', codigoActivo: 'ACT-002', tipo: 'MOUSE', roomId: OTHER });
  assert.ok(await repo.findByPlacaSena('pl-001'));
  assert.ok(await repo.findByCodigoActivo('act-002'));
  assert.equal(await repo.findByPlacaSena('NO'), null);
  assert.equal((await repo.findAll({ roomId: ROOM })).length, 1);
  assert.equal((await repo.findAll({ tipo: 'MOUSE' })).length, 1);
  assert.equal((await repo.findAll({ estado: 'FUERA_DE_SERVICIO' })).length, 0);
});

test('Equipos (memoria) · update cambia datos, estado y ambiente; countByRoom cuenta por tipo', async () => {
  const repo = new InMemoryEquipmentRepository();
  const a = await repo.create(pc);
  await repo.create({ placaSena: 'PL-002', codigoActivo: 'ACT-002', tipo: 'MOUSE', roomId: ROOM });
  assert.equal(await repo.countByRoom(ROOM), 2);
  assert.equal(await repo.countByRoom(ROOM, 'COMPUTADOR'), 1);
  const moved = await repo.update(a.id, { roomId: OTHER, estado: 'MANTENIMIENTO' });
  assert.equal(moved?.roomId, OTHER);
  assert.equal(moved?.estado, 'MANTENIMIENTO');
  assert.equal(await repo.countByRoom(ROOM, 'COMPUTADOR'), 0);
  assert.equal(await repo.update('00000000-0000-4000-8000-000000000000', { tipo: 'MOUSE' }), null);
});
