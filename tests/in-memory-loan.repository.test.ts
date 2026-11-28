import test from 'node:test';
import assert from 'node:assert/strict';
import { InMemoryLoanRepository } from '../src/repositories/in-memory-loan.repository';

const ROOM = 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44';
const valid = { roomId: ROOM, instructorId: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33', guardaId: 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', numeroPc: 1 };

test('Préstamos (memoria) · create asigna id incremental, PENDIENTE_APROBACION y acceptedAt null', async () => {
  const repo = new InMemoryLoanRepository();
  const a = await repo.create(valid);
  const b = await repo.create({ ...valid, numeroPc: 2 });
  assert.deepEqual([a.id, b.id], [1, 2]);
  assert.equal(a.estado, 'PENDIENTE_APROBACION');
  assert.equal(a.acceptedAt, null);
  assert.ok(!Number.isNaN(Date.parse(a.createdAt)));
});

test('Préstamos (memoria) · devuelve copias: modificarlas no altera lo almacenado', async () => {
  const repo = new InMemoryLoanRepository();
  const created = await repo.create(valid);
  created.numeroPc = 999;
  assert.equal((await repo.findById(created.id))?.numeroPc, 1);
});

test('Préstamos (memoria) · findAll filtra por roomId y findById devuelve null si no existe', async () => {
  const repo = new InMemoryLoanRepository();
  await repo.create(valid);
  await repo.create({ ...valid, roomId: 'a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' });
  assert.equal((await repo.findAll()).length, 2);
  assert.equal((await repo.findAll({ roomId: ROOM })).length, 1);
  assert.equal(await repo.findById(99), null);
});

test('Préstamos (memoria) · updateStatus es condicional: solo cambia si el estado esperado coincide', async () => {
  const repo = new InMemoryLoanRepository();
  const loan = await repo.create(valid);
  const ok = await repo.updateStatus(loan.id, 'PENDIENTE_APROBACION', 'APROBADO_Y_FIRMADO');
  assert.equal(ok?.estado, 'APROBADO_Y_FIRMADO');
  assert.ok(ok?.acceptedAt);
  assert.equal(await repo.updateStatus(loan.id, 'PENDIENTE_APROBACION', 'APROBADO_Y_FIRMADO'), null);
  assert.equal(await repo.updateStatus(99, 'PENDIENTE_APROBACION', 'APROBADO_Y_FIRMADO'), null);
});
