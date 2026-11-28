import { Request, Response, NextFunction } from 'express';
import { USER_ROLES } from '../dtos/user.dto';
import {
  hasOnlyKeys,
  isEmail,
  isNonEmptyString,
  isOneOf,
  isPlainObject,
  isUuid,
  queryText,
  rejectInvalid
} from './validation.utils';

export const validateCreateUserPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['email', 'nombre', 'rol']) ||
    !isEmail(body.email) ||
    !isNonEmptyString(body.nombre) ||
    !isOneOf(body.rol, USER_ROLES)
  ) {
    rejectInvalid(res, 'Datos del usuario inválidos.');
    return;
  }
  next();
};

export const validateUpdateUserPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    Object.keys(body).length === 0 ||
    !hasOnlyKeys(body, ['email', 'nombre', 'activo']) ||
    (body.email !== undefined && !isEmail(body.email)) ||
    (body.nombre !== undefined && !isNonEmptyString(body.nombre)) ||
    (body.activo !== undefined && typeof body.activo !== 'boolean')
  ) {
    rejectInvalid(res, 'Datos de actualización del usuario inválidos.');
    return;
  }
  next();
};

export const validateUserIdParam = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isUuid(req.params.id)) {
    rejectInvalid(res, 'El identificador del usuario debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateUserQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { rol, activo } = req.query;
  if (
    (rol !== undefined && !isOneOf(queryText(rol), USER_ROLES)) ||
    (activo !== undefined && !isOneOf(queryText(activo), ['true', 'false'] as const))
  ) {
    rejectInvalid(res, 'Los filtros rol (ADMIN, GUARDA, INSTRUCTOR) y activo (true, false) son inválidos.');
    return;
  }
  next();
};
