import 'dotenv/config';
import app from './src/app';
import { connectDatabase, disconnectDatabase } from './src/container';

const port = Number(process.env.PORT) || 5000;

const startServer = async (): Promise<void> => {
  // Si la base de datos no responde, el servidor no arranca (mejor fallar al inicio que en la primera petición).
  await connectDatabase();

  const server = app.listen(port, () => {
    console.log(`Servidor ControlLabs corriendo en http://localhost:${port}`);
  });

  server.once('error', (error: NodeJS.ErrnoException) => {
    console.error('No se pudo abrir el puerto HTTP:', error.code ?? error.name);
    process.exitCode = 1;
    void disconnectDatabase();
  });

  let shuttingDown = false;
  const shutdown = (signal: string): void => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.info(`Señal ${signal}: cerrando servidor y conexión a la base de datos.`);
    server.close((error) => {
      if (error) {
        console.error('Error al cerrar el servidor HTTP:', error);
        process.exitCode = 1;
      }
      void disconnectDatabase();
    });
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
};

void startServer().catch((error: unknown) => {
  console.error(
    'No se pudo iniciar ControlLabs. Si usas PostgreSQL revisa PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD y que el servidor esté encendido.',
    error instanceof Error ? error.message : error
  );
  process.exitCode = 1;
  void disconnectDatabase();
});
