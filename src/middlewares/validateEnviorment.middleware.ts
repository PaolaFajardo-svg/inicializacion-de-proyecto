import { Request, Response, NextFunction } from 'express';
import { ROOM_STATUSES } from '../dtos/enviorment.dto';
import {
  hasOnlyKeys,
  isNonEmptyString,
  isNonNegativeInteger,
  isOneOf,
  isPlainObject,
  isUuid,
  queryText,
  rejectInvalid
} from './validation.utils';

export const validateCreateRoomPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['nombre', 'bloque', 'capacidadPcs', 'estado']) ||
    !isNonEmptyString(body.nombre) ||
    !isNonEmptyString(body.bloque) ||
    !isNonNegativeInteger(body.capacidadPcs) ||
    (body.estado !== undefined && !isOneOf(body.estado, ROOM_STATUSES))
  ) {
    rejectInvalid(res, 'Datos del ambiente inválidos.');
    return;
  }
  next();
};

export const validateUpdateRoomPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    Object.keys(body).length === 0 ||
    !hasOnlyKeys(body, ['nombre', 'bloque', 'capacidadPcs', 'estado']) ||
    (body.nombre !== undefined && !isNonEmptyString(body.nombre)) ||
    (body.bloque !== undefined && !isNonEmptyString(body.bloque)) ||
    (body.capacidadPcs !== undefined && !isNonNegativeInteger(body.capacidadPcs)) ||
    (body.estado !== undefined && !isOneOf(body.estado, ROOM_STATUSES))
  ) {
    rejectInvalid(res, 'Datos de actualización del ambiente inválidos.');
    return;
  }
  next();
};

export const validateRoomIdParam = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isUuid(req.params.id)) {
    rejectInvalid(res, 'El identificador del ambiente debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateRoomQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { estado, bloque } = req.query;
  if (
    (estado !== undefined && !isOneOf(queryText(estado), ROOM_STATUSES)) ||
    (bloque !== undefined && !isNonEmptyString(queryText(bloque)))
  ) {
    rejectInvalid(res, 'Los filtros estado (OPERATIVO, MANTENIMIENTO, INACTIVO) y bloque son inválidos.');
    return;
  }
  next();
};
