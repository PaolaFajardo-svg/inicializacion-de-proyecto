import { Response } from 'express';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID_REGEX.test(value);

export const isEmail = (value: unknown): value is string =>
  typeof value === 'string' && EMAIL_REGEX.test(value.trim());

export const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== '';

export const isNonNegativeInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

export const isOneOf = <T extends string>(
  value: unknown,
  options: readonly T[]
): value is T =>
  typeof value === 'string' && (options as readonly string[]).includes(value);

export const hasOnlyKeys = (
  value: Record<string, unknown>,
  allowed: readonly string[]
): boolean => Object.keys(value).every((key) => allowed.includes(key));

/** Devuelve el query param solo si llegó como texto (no como array u objeto). */
export const queryText = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

export const rejectInvalid = (res: Response, error: string): void => {
  res.status(400).json({ success: false, error });
};
