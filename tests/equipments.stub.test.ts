import test from 'node:test';
import assert from 'node:assert/strict';
import { EquipmentController } from '../src/controllers/equipments.controller';
import { mockReq, runChain } from './helpers';

for (const handler of ["createEquipment", "getEquipmentsByFilter", "getEquipmentById", "updateEquipment"] as const) {
  test(`Equipos · ${handler} responde 501 (operación pendiente)`, async () => {
    const { res } = await runChain([EquipmentController[handler]], mockReq({ params: { id: '1' } }));
    assert.equal(res.statusCode, 501);
    assert.equal(res.body.success, false);
  });
}
