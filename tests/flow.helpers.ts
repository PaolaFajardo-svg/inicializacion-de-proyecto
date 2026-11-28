import { globalErrorHandler } from '../src/middlewares/errorHandler.middleware';
import { Handler, mockReq, runChain } from './helpers';

export const ZERO = '00000000-0000-4000-8000-000000000000';

/** Ejecuta una cadena de handlers como lo hace el router y devuelve la respuesta (status + body). */
export const send = async (chain: Handler[], req: Record<string, unknown> = {}) => {
  const log = console.log, err = console.error;
  console.log = () => undefined; console.error = () => undefined;
  try {
    const { res } = await runChain(chain, mockReq(req), globalErrorHandler);
    return res as { statusCode: number; body: any };
  } finally { console.log = log; console.error = err; }
};
