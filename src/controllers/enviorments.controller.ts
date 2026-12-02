import { Request, Response } from 'express';
import { roomService } from '../container';
import { ICreateRoomDTO, IUpdateRoomDTO, RoomStatus } from '../dtos/enviorment.dto';
import { queryText } from '../middlewares/validation.utils';

export class RoomController {
  public static createRoom = async (
    req: Request<Record<string, string>, unknown, ICreateRoomDTO>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.createRoom(req.body);
    res.status(201).json({ success: true, data: room });
  };

  public static getRoomsByFilter = async (req: Request, res: Response): Promise<void> => {
    const estado = queryText(req.query.estado) as RoomStatus | undefined;
    const bloque = queryText(req.query.bloque);

    const rooms = await roomService.getRooms({ estado, bloque });
    res.status(200).json({ success: true, data: rooms });
  };

  public static getRoomById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.getRoomDetail(req.params.id);
    res.status(200).json({ success: true, data: room });
  };

  public static updateRoom = async (
    req: Request<{ id: string }, unknown, IUpdateRoomDTO>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.updateRoom(req.params.id, req.body);
    res.status(200).json({ success: true, data: room });
  };
}
