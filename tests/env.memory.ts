// Las pruebas de flujo usan los repositorios en memoria: no necesitan PostgreSQL.
process.env.REPOSITORY_DRIVER = 'memory';
