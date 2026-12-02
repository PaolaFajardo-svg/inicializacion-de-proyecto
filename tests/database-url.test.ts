import test from 'node:test';
import assert from 'node:assert/strict';
import { createDatabaseUrl } from '../src/db/database-url';

const KEYS = ['PGHOST', 'PGPORT', 'PGDATABASE', 'PGUSER', 'PGPASSWORD', 'PGSCHEMA', 'PGSSLMODE', 'DATABASE_URL'];
const withEnv = (vars: Record<string, string>, fn: () => void) => {
  const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
  for (const k of KEYS) delete process.env[k];
  Object.assign(process.env, vars);
  try { fn(); } finally {
    for (const k of KEYS) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; }
  }
};
const base = { PGHOST: 'localhost', PGPORT: '5432', PGDATABASE: 'controllabs', PGUSER: 'postgres', PGPASSWORD: 'secreta' };

test('database-url · arma la URL con esquema public por defecto y la deja en DATABASE_URL', () => {
  withEnv(base, () => {
    const url = createDatabaseUrl();
    assert.equal(url, 'postgresql://postgres:secreta@localhost:5432/controllabs?schema=public');
    assert.equal(process.env.DATABASE_URL, url);
  });
});

test('database-url · codifica caracteres especiales de la contraseña y respeta PGSCHEMA y PGSSLMODE', () => {
  withEnv({ ...base, PGPASSWORD: 'p@ss:/word#1', PGSCHEMA: 'app', PGSSLMODE: 'require' }, () => {
    const url = new URL(createDatabaseUrl());
    assert.equal(decodeURIComponent(url.password), 'p@ss:/word#1');
    assert.equal(url.searchParams.get('schema'), 'app');
    assert.equal(url.searchParams.get('sslmode'), 'require');
  });
});

test('database-url · falta una variable o el puerto es inválido → error claro', () => {
  withEnv({ PGHOST: 'localhost' }, () => assert.throws(() => createDatabaseUrl(), /PGPORT.*PGDATABASE|Faltan variables/));
  withEnv({ ...base, PGPORT: '99999' }, () => assert.throws(() => createDatabaseUrl(), /PGPORT/));
  withEnv({ ...base, PGPORT: 'abc' }, () => assert.throws(() => createDatabaseUrl(), /PGPORT/));
});
