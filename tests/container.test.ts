import './env.memory';
import test from 'node:test';
import assert from 'node:assert/strict';
import { connectDatabase, disconnectDatabase, userService, dashboardService } from '../src/container';

test('Container (modo memoria) · expone los servicios y conectar/desconectar no hacen nada', async () => {
  assert.ok(userService);
  assert.ok(dashboardService);
  await connectDatabase();
  await disconnectDatabase();
});
