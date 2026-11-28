import { Request, Response, NextFunction } from 'express';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../dtos/equipment.dto';
import {
  hasOnlyKeys,
  isNonEmptyString,
  isOneOf,
  isPlainObject,
  isUuid,
  queryText,
  rejectInvalid
} from './validation.utils';

export const validateCreateEquipmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['placaSena', 'codigoActivo', 'tipo', 'roomId']) ||
    !isNonEmptyString(body.placaSena) ||
    !isNonEmptyString(body.codigoActivo) ||
    !isOneOf(body.tipo, EQUIPMENT_TYPES) ||
    !isUuid(body.roomId)
  ) {
    rejectInvalid(res, 'Datos del equipo inválidos.');
    return;
  }
  next();
};

export const validateUpdateEquipmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    Object.keys(body).length === 0 ||
    !hasOnlyKeys(body, ['placaSena', 'codigoActivo', 'tipo', 'estado', 'roomId']) ||
    (body.placaSena !== undefined && !isNonEmptyString(body.placaSena)) ||
    (body.codigoActivo !== undefined && !isNonEmptyString(body.codigoActivo)) ||
    (body.tipo !== undefined && !isOneOf(body.tipo, EQUIPMENT_TYPES)) ||
    (body.estado !== undefined && !isOneOf(body.estado, EQUIPMENT_STATUSES)) ||
    (body.roomId !== undefined && !isUuid(body.roomId))
  ) {
    rejectInvalid(res, 'Datos de actualización del equipo inválidos.');
    return;
  }
  next();
};

export const validateEquipmentIdParam = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isUuid(req.params.id)) {
    rejectInvalid(res, 'El identificador del equipo debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateEquipmentQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { roomId, estado, tipo } = req.query;
  if (
    (roomId !== undefined && !isUuid(queryText(roomId))) ||
    (estado !== undefined && !isOneOf(queryText(estado), EQUIPMENT_STATUSES)) ||
    (tipo !== undefined && !isOneOf(queryText(tipo), EQUIPMENT_TYPES))
  ) {
    rejectInvalid(res, 'Los filtros roomId (UUID), estado o tipo son inválidos.');
    return;
  }
  next();
};
