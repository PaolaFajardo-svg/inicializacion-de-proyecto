import test from 'node:test';
import assert from 'node:assert/strict';
import { LoanService } from '../src/services/loan.service';
import { InMemoryLoanRepository } from '../src/repositories/in-memory-loan.repository';
import { DomainError } from '../src/errors/domain.error';

const ROOM = 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44';
const valid = { roomId: ROOM, instructorId: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33', guardaId: 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', numeroPc: 1 };
const newService = () => new LoanService(new InMemoryLoanRepository());
const rejectsWith = (p: Promise<unknown>, code: string) =>
  assert.rejects(p, (e: unknown) => e instanceof DomainError && e.code === code);

test('Servicio de préstamos · createLoan válido crea pendiente y normaliza UUID a minúsculas', async () => {
  const loan = await newService().createLoan({ ...valid, roomId: ROOM.toUpperCase() });
  assert.equal(loan.estado, 'PENDIENTE_APROBACION');
  assert.equal(loan.roomId, ROOM);
});

test('Servicio de préstamos · numeroPc 0, negativo o decimal → VALIDATION_ERROR', async () => {
  const s = newService();
  for (const n of [0, -3, 2.5]) await rejectsWith(s.createLoan({ ...valid, numeroPc: n }), 'VALIDATION_ERROR');
});

test('Servicio de préstamos · getLoans filtra por roomId y rechaza filtro que no es UUID', async () => {
  const s = newService();
  await s.createLoan(valid);
  assert.equal((await s.getLoans({ roomId: ROOM })).length, 1);
  await rejectsWith(s.getLoans({ roomId: 'xxx' }), 'VALIDATION_ERROR');
});

test('Servicio de préstamos · getLoanDetail: inexistente → NOT_FOUND, id inválido → VALIDATION_ERROR', async () => {
  const s = newService();
  await rejectsWith(s.getLoanDetail(999), 'NOT_FOUND');
  await rejectsWith(s.getLoanDetail(NaN), 'VALIDATION_ERROR');
  await rejectsWith(s.getLoanDetail(-1), 'VALIDATION_ERROR');
});

test('Servicio de préstamos · acceptLoan: 1ª vez aprobado, 2ª vez CONFLICT, inexistente NOT_FOUND', async () => {
  const s = newService();
  const loan = await s.createLoan(valid);
  const accepted = await s.acceptLoan(loan.id);
  assert.equal(accepted.estado, 'APROBADO_Y_FIRMADO');
  assert.ok(accepted.acceptedAt);
  await rejectsWith(s.acceptLoan(loan.id), 'CONFLICT');
  await rejectsWith(s.acceptLoan(999), 'NOT_FOUND');
});
