import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';
import { validateDashboardRoomIdParam } from '../middlewares/validateDashboard.middleware';

const router = Router();

router.get('/summary', DashboardController.getSummary);
router.get('/incidents', DashboardController.getIncidentsDashboard);
router.get('/enviorments/:id', validateDashboardRoomIdParam, DashboardController.getRoomDashboard);

export default router;
