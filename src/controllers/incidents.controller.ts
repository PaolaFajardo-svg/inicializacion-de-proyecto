import { Request, Response } from 'express';
import { incidentService } from '../container';
import {
  ICreateIncidentDTO,
  IncidentPriority,
  IncidentStatus,
  IUpdateIncidentStatusDTO
} from '../dtos/incident.dto';
import { queryText } from '../middlewares/validation.utils';

export class IncidentController {
  public static createIncident = async (
    req: Request<Record<string, string>, unknown, ICreateIncidentDTO>,
    res: Response
  ): Promise<void> => {
    const incident = await incidentService.createIncident(req.body);
    res.status(201).json({ success: true, data: incident });
  };

  public static getIncidentHistory = async (req: Request, res: Response): Promise<void> => {
    const incidents = await incidentService.getIncidents({
      estado: queryText(req.query.estado) as IncidentStatus | undefined,
      prioridad: queryText(req.query.prioridad) as IncidentPriority | undefined,
      equipmentId: queryText(req.query.equipmentId)
    });
    res.status(200).json({ success: true, data: incidents });
  };

  public static getIncidentById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const incident = await incidentService.getIncidentDetail(Number(req.params.id));
    res.status(200).json({ success: true, data: incident });
  };

  public static updateIncidentStatus = async (
    req: Request<{ id: string }, unknown, IUpdateIncidentStatusDTO>,
    res: Response
  ): Promise<void> => {
    const incident = await incidentService.updateIncidentStatus(Number(req.params.id), req.body);
    res.status(200).json({ success: true, data: incident });
  };
}
