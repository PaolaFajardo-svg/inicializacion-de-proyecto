import { Request, Response, NextFunction } from 'express';
import { isUuid, rejectInvalid } from './validation.utils';

export const validateDashboardRoomIdParam = (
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
