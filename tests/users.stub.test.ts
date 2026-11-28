import test from 'node:test';
import assert from 'node:assert/strict';
import { UserController } from '../src/controllers/users.controller';
import { mockReq, runChain } from './helpers';

for (const handler of ["createUser", "getUsersByFilter", "getUserById", "updateUser", "deleteUser"] as const) {
  test(`Usuarios · ${handler} responde 501 (operación pendiente)`, async () => {
    const { res } = await runChain([UserController[handler]], mockReq({ params: { id: '1' } }));
    assert.equal(res.statusCode, 501);
    assert.equal(res.body.success, false);
  });
}
