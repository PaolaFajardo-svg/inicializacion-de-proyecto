import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLoanPayload } from '../src/middlewares/validateLoan.middleware';
import { mockReq, runChain } from './helpers';

const ROOM = 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44';
const INSTRUCTOR = 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33';
const GUARDA = 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380b22';
const valid = { roomId: ROOM, instructorId: INSTRUCTOR, guardaId: GUARDA, numeroPc: 1 };
const terminal = (_req: unknown, res: any) => { res.status(501).json({ success: false }); };
const post = (body: unknown) => mockReq({ method: 'POST', originalUrl: '/api/v1/loans', body });

test('Validador (guía 4) · body válido con UUID pasa al controlador', async () => {
  assert.equal((await runChain([validateLoanPayload, terminal], post(valid))).reachedEnd, true);
});

test('Validador (guía 4) · UUID inválido, campo extra, tipo incorrecto o body incompleto → 400', async () => {
  const casos: unknown[] = [
    { ...valid, roomId: 'no-es-uuid' },
    { ...valid, aula: '301' },
    { ...valid, numeroPc: '1' },
    { ...valid, numeroPc: 1.5 },
    { roomId: ROOM },
    []
  ];
  for (const body of casos) {
    const { res, reachedEnd } = await runChain([validateLoanPayload, terminal], post(body));
    assert.equal(res.statusCode, 400, JSON.stringify(body));
    assert.equal(reachedEnd, false);
  }
});

test('Validador (guía 4) · numeroPc 0 pasa el formato (la regla "positivo" es del servicio)', async () => {
  assert.equal((await runChain([validateLoanPayload, terminal], post({ ...valid, numeroPc: 0 }))).reachedEnd, true);
});
