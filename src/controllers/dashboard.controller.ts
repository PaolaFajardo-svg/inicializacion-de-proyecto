import { Request, Response } from 'express';

export class DashboardController {
  public static getSummary = (_req: Request, res: Response): void => {
    // TODO: calcular y responder el resumen consolidado.
    res.status(501).json({
      success: false,
      message: 'El resumen del panel todavía no está implementado.'
    });
  };

  public static getRoomDashboard = (_req: Request, res: Response): void => {
    // TODO: calcular el panel del ambiente de req.params.id.
    res.status(501).json({
      success: false,
      message: 'El panel por ambiente todavía no está implementado.'
    });
  };

  public static getIncidentsDashboard = (_req: Request, res: Response): void => {
    // TODO: calcular el panel de novedades.
    res.status(501).json({
      success: false,
      message: 'El panel de novedades todavía no está implementado.'
    });
  };
}
