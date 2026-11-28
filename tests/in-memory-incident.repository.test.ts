import test from 'node:test';
import assert from 'node:assert/strict';
import { InMemoryIncidentRepository } from '../src/repositories/in-memory-incident.repository';

const ID = 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44';
const base = { equipmentId: ID, reportedBy: ID, descripcion: 'No enciende', prioridad: 'ALTA' as const };

test('Novedades (memoria) · create asigna id incremental, estado PENDIENTE y sin resolución', async () => {
  const repo = new InMemoryIncidentRepository();
  const a = await repo.create(base);
  const b = await repo.create(base);
  assert.deepEqual([a.id, b.id], [1, 2]);
  assert.equal(a.estado, 'PENDIENTE');
  assert.equal(a.resolvedAt, null);
  assert.equal(a.resolvedBy, null);
});

test('Novedades (memoria) · findAll filtra por estado, prioridad y equipo', async () => {
  const repo = new InMemoryIncidentRepository();
  await repo.create(base);
  await repo.create({ ...base, prioridad: 'BAJA', equipmentId: 'a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' });
  assert.equal((await repo.findAll({ prioridad: 'ALTA' })).length, 1);
  assert.equal((await repo.findAll({ equipmentId: ID })).length, 1);
  assert.equal((await repo.findAll({ estado: 'RESUELTA' })).length, 0);
  assert.equal((await repo.findAll()).length, 2);
  assert.equal(await repo.findById(99), null);
});

test('Novedades (memoria) · updateStatus es condicional y guarda quién y cuándo resolvió', async () => {
  const repo = new InMemoryIncidentRepository();
  const i = await repo.create(base);
  assert.equal(await repo.updateStatus(i.id, 'EN_PROCESO', 'RESUELTA', ID), null, 'estado esperado distinto');
  const proc = await repo.updateStatus(i.id, 'PENDIENTE', 'EN_PROCESO');
  assert.equal(proc?.estado, 'EN_PROCESO');
  assert.equal(proc?.resolvedAt, null);
  const done = await repo.updateStatus(i.id, 'EN_PROCESO', 'RESUELTA', ID);
  assert.equal(done?.estado, 'RESUELTA');
  assert.equal(done?.resolvedBy, ID);
  assert.ok(done?.resolvedAt);
});
