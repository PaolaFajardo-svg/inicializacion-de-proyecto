import { Request, Response } from 'express';
import { equipmentService } from '../container';
import {
  EquipmentStatus,
  EquipmentType,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';
import { queryText } from '../middlewares/validation.utils';

export class EquipmentController {
  public static createEquipment = async (
    req: Request<Record<string, string>, unknown, ICreateEquipmentDTO>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.createEquipment(req.body);
    res.status(201).json({ success: true, data: equipment });
  };

  public static getEquipmentsByFilter = async (req: Request, res: Response): Promise<void> => {
    const equipments = await equipmentService.getEquipments({
      roomId: queryText(req.query.roomId),
      estado: queryText(req.query.estado) as EquipmentStatus | undefined,
      tipo: queryText(req.query.tipo) as EquipmentType | undefined
    });
    res.status(200).json({ success: true, data: equipments });
  };

  public static getEquipmentById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.getEquipmentDetail(req.params.id);
    res.status(200).json({ success: true, data: equipment });
  };

  public static updateEquipment = async (
    req: Request<{ id: string }, unknown, IUpdateEquipmentDTO>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.updateEquipment(req.params.id, req.body);
    res.status(200).json({ success: true, data: equipment });
  };
}
