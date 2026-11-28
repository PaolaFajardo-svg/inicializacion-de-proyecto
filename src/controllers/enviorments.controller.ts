import { Request, Response } from 'express';

export class RoomController {
  public static createRoom = (_req: Request, res: Response): void => {
    // TODO: llamar al servicio con req.body y responder 201 con el ambiente creado.
    res.status(501).json({
      success: false,
      message: 'La creación de ambientes todavía no está implementada.'
    });
  };

  public static getRoomsByFilter = (_req: Request, res: Response): void => {
    // TODO: tomar los filtros de req.query y responder con los ambientes.
    res.status(501).json({
      success: false,
      message: 'El listado de ambientes todavía no está implementado.'
    });
  };

  public static getRoomById = (_req: Request, res: Response): void => {
    // TODO: pasar req.params.id a la consulta y responder con el ambiente.
    res.status(501).json({
      success: false,
      message: 'La consulta de un ambiente todavía no está implementada.'
    });
  };

  public static updateRoom = (_req: Request, res: Response): void => {
    // TODO: aplicar los cambios de req.body al ambiente de req.params.id.
    res.status(501).json({
      success: false,
      message: 'La actualización de ambientes todavía no está implementada.'
    });
  };
}
