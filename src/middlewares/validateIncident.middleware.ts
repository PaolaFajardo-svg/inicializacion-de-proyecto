import { Request, Response, NextFunction } from 'express';
import { INCIDENT_PRIORITIES, INCIDENT_STATUSES } from '../dtos/incident.dto';
import {
  hasOnlyKeys,
  isNonEmptyString,
  isOneOf,
  isPlainObject,
  isUuid,
  queryText,
  rejectInvalid
} from './validation.utils';

export const validateCreateIncidentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['equipmentId', 'reportedBy', 'descripcion', 'prioridad']) ||
    !isUuid(body.equipmentId) ||
    !isUuid(body.reportedBy) ||
    !isNonEmptyString(body.descripcion) ||
    !isOneOf(body.prioridad, INCIDENT_PRIORITIES)
  ) {
    rejectInvalid(res, 'Datos de la novedad inválidos.');
    return;
  }
  next();
};

export const validateIncidentStatusPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;
  if (
    !isPlainObject(body) ||
    !hasOnlyKeys(body, ['estado', 'resolvedBy']) ||
    !isOneOf(body.estado, INCIDENT_STATUSES) ||
    (body.resolvedBy !== undefined && !isUuid(body.resolvedBy))
  ) {
    rejectInvalid(res, 'El estado debe ser PENDIENTE, EN_PROCESO o RESUELTA y resolvedBy, si se envía, un UUID.');
    return;
  }
  next();
};

export const validateIncidentIdParam = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!/^[1-9]\d*$/.test(String(req.params.id))) {
    rejectInvalid(res, 'El identificador de la novedad debe ser un entero positivo.');
    return;
  }
  next();
};

export const validateIncidentQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { estado, prioridad, equipmentId } = req.query;
  if (
    (estado !== undefined && !isOneOf(queryText(estado), INCIDENT_STATUSES)) ||
    (prioridad !== undefined && !isOneOf(queryText(prioridad), INCIDENT_PRIORITIES)) ||
    (equipmentId !== undefined && !isUuid(queryText(equipmentId)))
  ) {
    rejectInvalid(res, 'Los filtros estado, prioridad o equipmentId (UUID) son inválidos.');
    return;
  }
  next();
};
