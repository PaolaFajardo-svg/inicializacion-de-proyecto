import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDashboardRoomIdParam } from '../src/middlewares/validateDashboard.middleware';
import { mockReq, runChain } from './helpers';

const ok = (_q: unknown, res: any) => { res.status(200).json({ ok: true }); };

test('Panel · el id del ambiente debe ser un UUID válido', async () => {
  const good = await runChain([validateDashboardRoomIdParam, ok], mockReq({ params: { id: 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44' } }));
  assert.equal(good.res.statusCode, 200);
  const bad = await runChain([validateDashboardRoomIdParam, ok], mockReq({ params: { id: '1' } }));
  assert.equal(bad.res.statusCode, 400);
  assert.equal(bad.reachedEnd, false);
});
