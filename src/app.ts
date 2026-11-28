import express from 'express';
import cors from 'cors';
import apiRoutes from './routes';
import { requestLogger } from './middlewares/logger.middleware';
import { globalErrorHandler } from './middlewares/errorHandler.middleware';

const app = express();

// 1. Middlewares globales: el logger va antes del parser para auditar también JSON malformado.
app.use(cors());
app.use(requestLogger);
app.use(express.json());

// 2. Health check y rutas de la API.
app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'ControlLabs API operando correctamente',
    timestamp: new Date().toISOString()
  });
});

// Ruta temporal para probar el 500 (solo fuera de producción).
if (process.env.NODE_ENV !== 'production') {
  app.get('/__test/error', (_req, _res, next) => {
    next(new Error('Error de prueba'));
  });
}

app.use('/api/v1', apiRoutes);

// 3. 404 cuando ninguna ruta coincide.
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Ruta no encontrada.' });
});

// 4. Manejador global de errores: siempre al final.
app.use(globalErrorHandler);

export default app;
