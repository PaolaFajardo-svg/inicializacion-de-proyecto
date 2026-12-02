import { DomainError } from '../errors/domain.error';

export const prismaErrorCode = (error: unknown): string | undefined =>
  typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
    ? error.code
    : undefined;

/** P2025: el registro que se quería actualizar no existe. */
export const isRecordNotFound = (error: unknown): boolean => prismaErrorCode(error) === 'P2025';

/**
 * Traduce errores de escritura de Prisma a errores de dominio (el servicio y el manejador global
 * los convierten en 409/404/400). Cualquier otro error se relanza tal cual (termina en 500).
 *  P2002 = valor único repetido · P2003 = clave foránea inexistente · P2004 = regla CHECK incumplida
 */
export const rethrowWriteError = (
  error: unknown,
  messages: { unique?: string; reference?: string }
): never => {
  const code = prismaErrorCode(error);
  if (code === 'P2002' && messages.unique) {
    throw new DomainError('CONFLICT', messages.unique);
  }
  if (code === 'P2003' && messages.reference) {
    throw new DomainError('NOT_FOUND', messages.reference);
  }
  if (code === 'P2004') {
    throw new DomainError('VALIDATION_ERROR', 'Los datos incumplen una restricción de la base de datos.');
  }
  throw error;
};

/** Convierte un texto de la base de datos en un valor del catálogo, o falla si no pertenece. */
export const asCatalogValue = <T extends string>(
  value: string,
  catalog: readonly T[],
  label: string
): T => {
  if ((catalog as readonly string[]).includes(value)) {
    return value as T;
  }
  throw new Error(`${label} no reconocido en la base de datos: ${value}`);
};
