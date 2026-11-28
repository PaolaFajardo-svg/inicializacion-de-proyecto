import { Router } from 'express';
import loanRoutes from './loans.routes';
import userRoutes from './users.routes';
import enviormentRoutes from './enviorments.routes';
import equipmentRoutes from './equipments.routes';
import incidentRoutes from './incidents.routes';

const router = Router();

router.use('/loans', loanRoutes);
router.use('/users', userRoutes);
router.use('/enviorments', enviormentRoutes);
router.use('/equipments', equipmentRoutes);
router.use('/incidents', incidentRoutes);

export default router;
