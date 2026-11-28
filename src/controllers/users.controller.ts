import { Request, Response } from 'express';

export class UserController {
  public static createUser = (_req: Request, res: Response): void => {
    // TODO: llamar al servicio con req.body y responder 201 con el usuario creado.
    res.status(501).json({
      success: false,
      message: 'El registro de usuarios todavía no está implementado.'
    });
  };

  public static getUsersByFilter = (_req: Request, res: Response): void => {
    // TODO: tomar los filtros de req.query, llamar al servicio y responder con la lista.
    res.status(501).json({
      success: false,
      message: 'El listado de usuarios todavía no está implementado.'
    });
  };

  public static getUserById = (_req: Request, res: Response): void => {
    // TODO: pasar req.params.id a la consulta y responder con el usuario.
    res.status(501).json({
      success: false,
      message: 'La consulta de un usuario todavía no está implementada.'
    });
  };

  public static updateUser = (_req: Request, res: Response): void => {
    // TODO: aplicar los cambios de req.body al usuario indicado en req.params.id.
    res.status(501).json({
      success: false,
      message: 'La actualización de usuarios todavía no está implementada.'
    });
  };

  public static deleteUser = (_req: Request, res: Response): void => {
    // TODO: desactivar lógicamente al usuario indicado en req.params.id.
    res.status(501).json({
      success: false,
      message: 'La eliminación lógica de usuarios todavía no está implementada.'
    });
  };
}
