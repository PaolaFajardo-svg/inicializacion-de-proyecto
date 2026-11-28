import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';

const router = Router();

router.get('/summary', DashboardController.getSummary);
router.get('/enviorments/:id', DashboardController.getRoomDashboard);
router.get('/incidents', DashboardController.getIncidentsDashboard);

export default router;
