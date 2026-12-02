import { Request, Response } from 'express';
import { dashboardService } from '../container';

export class DashboardController {
  public static getSummary = async (_req: Request, res: Response): Promise<void> => {
    const summary = await dashboardService.getSummary();
    res.status(200).json({ success: true, data: summary });
  };

  public static getRoomDashboard = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const data = await dashboardService.getRoomDashboard(req.params.id);
    res.status(200).json({ success: true, data });
  };

  public static getIncidentsDashboard = async (_req: Request, res: Response): Promise<void> => {
    const data = await dashboardService.getIncidentsDashboard();
    res.status(200).json({ success: true, data });
  };
}
