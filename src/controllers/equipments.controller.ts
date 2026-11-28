import { Request, Response } from 'express';

export class EquipmentController {
  public static createEquipment = (_req: Request, res: Response): void => {
    // TODO: llamar al servicio con req.body y responder 201 con el equipo creado.
    res.status(501).json({
      success: false,
      message: 'El registro de equipos todavía no está implementado.'
    });
  };

  public static getEquipmentsByFilter = (_req: Request, res: Response): void => {
    // TODO: tomar los filtros de req.query y responder con los equipos.
    res.status(501).json({
      success: false,
      message: 'El listado de equipos todavía no está implementado.'
    });
  };

  public static getEquipmentById = (_req: Request, res: Response): void => {
    // TODO: pasar req.params.id a la consulta y responder con el equipo.
    res.status(501).json({
      success: false,
      message: 'La consulta de un equipo todavía no está implementada.'
    });
  };

  public static updateEquipment = (_req: Request, res: Response): void => {
    // TODO: aplicar los cambios de req.body al equipo de req.params.id.
    res.status(501).json({
      success: false,
      message: 'La actualización de equipos todavía no está implementada.'
    });
  };
}
