import './env.memory';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LoanController } from '../src/controllers/loan.controller';
import { validateLoanPayload } from '../src/middlewares/validateLoan.middleware';
import { send, ZERO } from './flow.helpers';

const body = { roomId: 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44', instructorId: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33', guardaId: 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', numeroPc: 1 };
const create = [validateLoanPayload, LoanController.createLoan];

test('POST /loans válido → 201 con data.id y estado PENDIENTE_APROBACION', async () => {
  const r = await send(create, { method: 'POST', body });
  assert.equal(r.statusCode, 201);
  assert.equal(r.body.success, true);
  assert.equal(r.body.data.estado, 'PENDIENTE_APROBACION');
  assert.equal(r.body.data.id, 1);
});

test('GET /loans/search?roomId → 200; roomId inválido o repetido → 400', async () => {
  assert.equal((await send([LoanController.getLoansByFilter], { query: { roomId: body.roomId } })).body.data.length, 1);
  const bad = await send([LoanController.getLoansByFilter], { query: { roomId: 'xxx' } });
  assert.equal(bad.statusCode, 400);
  assert.equal(bad.body.code, 'VALIDATION_ERROR');
  assert.equal((await send([LoanController.getLoansByFilter], { query: { roomId: [body.roomId, body.roomId] } })).statusCode, 400);
});

test('POST /loans con numeroPc 0 → 400 VALIDATION_ERROR del servicio y no crea registro; body inválido → 400 del middleware', async () => {
  const r = await send(create, { body: { ...body, numeroPc: 0 } });
  assert.equal(r.statusCode, 400);
  assert.equal(r.body.code, 'VALIDATION_ERROR');
  assert.equal((await send([LoanController.getLoansByFilter])).body.data.length, 1);
  assert.equal((await send(create, { body: { roomId: 'x' } })).statusCode, 400);
});

test('GET /loans/1 → 200; /999 → 404 NOT_FOUND; /abc → 400', async () => {
  assert.equal((await send([LoanController.getLoanById], { params: { id: '1' } })).statusCode, 200);
  const nf = await send([LoanController.getLoanById], { params: { id: '999' } });
  assert.equal(nf.statusCode, 404);
  assert.equal(nf.body.code, 'NOT_FOUND');
  assert.equal((await send([LoanController.getLoanById], { params: { id: 'abc' } })).statusCode, 400);
});

test('PUT /loans/1/accept → 200 y luego 409 CONFLICT; /999/accept → 404', async () => {
  const first = await send([LoanController.acceptLoanInventory], { method: 'PUT', params: { id: '1' } });
  assert.equal(first.statusCode, 200);
  assert.equal(first.body.data.estado, 'APROBADO_Y_FIRMADO');
  assert.ok(first.body.data.acceptedAt);
  const second = await send([LoanController.acceptLoanInventory], { method: 'PUT', params: { id: '1' } });
  assert.equal(second.statusCode, 409);
  assert.equal(second.body.code, 'CONFLICT');
  assert.equal((await send([LoanController.acceptLoanInventory], { params: { id: '999' } })).statusCode, 404);
});
