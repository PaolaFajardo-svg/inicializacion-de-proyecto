import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomController } from '../src/controllers/enviorments.controller';
import { mockReq, runChain } from './helpers';

for (const handler of ["createRoom", "getRoomsByFilter", "getRoomById", "updateRoom"] as const) {
  test(`Ambientes · ${handler} responde 501 (operación pendiente)`, async () => {
    const { res } = await runChain([RoomController[handler]], mockReq({ params: { id: '1' } }));
    assert.equal(res.statusCode, 501);
    assert.equal(res.body.success, false);
  });
}
