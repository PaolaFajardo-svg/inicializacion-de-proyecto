/**
 * Utilidades para probar middlewares sin levantar Express.
 * Simulan req/res y encadenan los handlers como lo hace el router:
 *  - si un handler llama next(), pasa al siguiente
 *  - si responde, la cadena se detiene
 *  - si next(err), lanza una excepción o rechaza la promesa, se invoca el manejador global
 */
export type Handler = (req: any, res: any, next: (err?: unknown) => void) => unknown;
export type ErrorHandler = (err: unknown, req: any, res: any, next: (err?: unknown) => void) => unknown;

export const mockReq = (overrides: Record<string, unknown> = {}) => ({
  method: 'GET',
  originalUrl: '/',
  params: {},
  query: {},
  body: undefined,
  ...overrides
});

export const mockRes = () => {
  const res: any = {
    statusCode: 200,
    body: undefined,
    headersSent: false,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      this.headersSent = true;
      return this;
    }
  };
  return res;
};

export async function runChain(handlers: Handler[], req: any, errorHandler?: ErrorHandler) {
  const res = mockRes();
  let reachedEnd = false;
  let pendingError: unknown = undefined;
  let hasError = false;

  for (const handler of handlers) {
    let nextCalled = false;
    const next = (err?: unknown) => {
      nextCalled = true;
      if (err !== undefined) {
        hasError = true;
        pendingError = err;
      }
    };
    if (handler === handlers[handlers.length - 1]) reachedEnd = true; // el último handler (controlador) fue invocado
    try {
      await handler(req, res, next);
    } catch (err) {
      hasError = true;
      pendingError = err;
      nextCalled = true;
    }
    if (hasError || !nextCalled) break;
  }

  if (hasError && errorHandler) {
    await errorHandler(pendingError, req, res, () => undefined);
  }
  return { res, reachedEnd, error: hasError ? pendingError : undefined };
}
