import test from 'node:test';
import assert from 'node:assert/strict';
test('Container (modo PostgreSQL) · sin variables PG* en .env falla con un mensaje claro', () => {
  process.env.REPOSITORY_DRIVER = 'prisma';
  for (const name of ['PGHOST', 'PGPORT', 'PGDATABASE', 'PGUSER', 'PGPASSWORD']) delete process.env[name];
  assert.throws(() => require('../src/container'), /Faltan variables de PostgreSQL en \.env/);
});
