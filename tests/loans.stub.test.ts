import test from 'node:test';
import assert from 'node:assert/strict';
import { LoanController } from '../src/controllers/loan.controller';
import { mockReq, runChain } from './helpers';

test('Guía 2 · POST /loans (createLoan) responde 501 y no afirma haber guardado nada', async () => {
  const { res } = await runChain([LoanController.createLoan], mockReq({ method: 'POST', body: { aula: 'Sala 302 TI' } }));
  assert.equal(res.statusCode, 501);
  assert.equal(res.body.success, false);
});

test('Guía 2 · GET /loans/search (getLoansByFilter) responde 501', async () => {
  const { res } = await runChain([LoanController.getLoansByFilter], mockReq({ query: { room: '302' } }));
  assert.equal(res.statusCode, 501);
});

test('Guía 2 · GET /loans/:id y PUT /loans/:id/accept responden 501 mencionando el id recibido', async () => {
  const detail = await runChain([LoanController.getLoanById], mockReq({ params: { id: '801' } }));
  assert.equal(detail.res.statusCode, 501);
  assert.match(detail.res.body.message, /801/);
  const accept = await runChain([LoanController.acceptLoanInventory], mockReq({ method: 'PUT', params: { id: '801' } }));
  assert.equal(accept.res.statusCode, 501);
  assert.match(accept.res.body.message, /801/);
});
