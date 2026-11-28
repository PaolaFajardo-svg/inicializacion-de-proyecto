import test from 'node:test';
import assert from 'node:assert/strict';
import { IncidentController } from '../src/controllers/incidents.controller';
import { mockReq, runChain } from './helpers';

for (const handler of ["createIncident", "getIncidentHistory", "getIncidentById", "updateIncidentStatus"] as const) {
  test(`Novedades · ${handler} responde 501 (operación pendiente)`, async () => {
    const { res } = await runChain([IncidentController[handler]], mockReq({ params: { id: '1' } }));
    assert.equal(res.statusCode, 501);
    assert.equal(res.body.success, false);
  });
}
