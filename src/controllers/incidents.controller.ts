import { Request, Response } from 'express';

export class IncidentController {
  public static createIncident = (_req: Request, res: Response): void => {
    // TODO: llamar al servicio con req.body y responder 201 con la novedad creada.
    res.status(501).json({
      success: false,
      message: 'El registro de novedades todavía no está implementado.'
    });
  };

  public static getIncidentHistory = (_req: Request, res: Response): void => {
    // TODO: tomar los filtros de req.query y responder con el historial.
    res.status(501).json({
      success: false,
      message: 'El historial de novedades todavía no está implementado.'
    });
  };

  public static getIncidentById = (_req: Request, res: Response): void => {
    // TODO: pasar req.params.id a la consulta y responder con la novedad.
    res.status(501).json({
      success: false,
      message: 'La consulta de una novedad todavía no está implementada.'
    });
  };

  public static updateIncidentStatus = (_req: Request, res: Response): void => {
    // TODO: cambiar el estado de la novedad de req.params.id según req.body.
    res.status(501).json({
      success: false,
      message: 'La actualización de novedades todavía no está implementada.'
    });
  };
}
