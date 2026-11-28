import test from 'node:test';
import assert from 'node:assert/strict';
import { DashboardController } from '../src/controllers/dashboard.controller';
import { mockReq, runChain } from './helpers';

for (const handler of ["getSummary", "getRoomDashboard", "getIncidentsDashboard"] as const) {
  test(`Panel · ${handler} responde 501 (operación pendiente)`, async () => {
    const { res } = await runChain([DashboardController[handler]], mockReq({ params: { id: '1' } }));
    assert.equal(res.statusCode, 501);
    assert.equal(res.body.success, false);
  });
}
