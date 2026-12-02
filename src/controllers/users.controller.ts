import { Request, Response } from 'express';
import { userService } from '../container';
import { ICreateUserDTO, IUpdateUserDTO, UserRole } from '../dtos/user.dto';
import { queryText } from '../middlewares/validation.utils';

export class UserController {
  public static createUser = async (
    req: Request<Record<string, string>, unknown, ICreateUserDTO>,
    res: Response
  ): Promise<void> => {
    const user = await userService.createUser(req.body);
    res.status(201).json({ success: true, data: user });
  };

  public static getUsersByFilter = async (req: Request, res: Response): Promise<void> => {
    const rol = queryText(req.query.rol) as UserRole | undefined;
    const activoText = queryText(req.query.activo);
    const activo = activoText === undefined ? undefined : activoText === 'true';

    const users = await userService.getUsers({ rol, activo });
    res.status(200).json({ success: true, data: users });
  };

  public static getUserById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const user = await userService.getUserDetail(req.params.id);
    res.status(200).json({ success: true, data: user });
  };

  public static updateUser = async (
    req: Request<{ id: string }, unknown, IUpdateUserDTO>,
    res: Response
  ): Promise<void> => {
    const user = await userService.updateUser(req.params.id, req.body);
    res.status(200).json({ success: true, data: user });
  };

  public static deleteUser = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const user = await userService.deactivateUser(req.params.id);
    res.status(200).json({ success: true, data: user });
  };
}
