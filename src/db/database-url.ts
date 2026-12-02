import 'dotenv/config';

const requiredVariables = ['PGHOST', 'PGPORT', 'PGDATABASE', 'PGUSER', 'PGPASSWORD'] as const;

/** Arma la URL de PostgreSQL desde las variables PG* del .env (la contraseña se codifica). */
export const createDatabaseUrl = (): string => {
  const missing = requiredVariables.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Faltan variables de PostgreSQL en .env: ${missing.join(', ')}`);
  }

  const port = Number(process.env.PGPORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PGPORT debe ser un puerto entero entre 1 y 65535.');
  }

  const url = new URL('postgresql://localhost');
  url.hostname = process.env.PGHOST as string;
  url.port = String(port);
  url.username = encodeURIComponent(process.env.PGUSER as string);
  url.password = encodeURIComponent(process.env.PGPASSWORD as string);
  url.pathname = `/${encodeURIComponent(process.env.PGDATABASE as string)}`;
  url.searchParams.set('schema', process.env.PGSCHEMA || 'public');
  if (process.env.PGSSLMODE) {
    url.searchParams.set('sslmode', process.env.PGSSLMODE);
  }

  const result = url.toString();
  process.env.DATABASE_URL = result;
  return result;
};
