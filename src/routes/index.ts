import { Router } from 'express';
import loanRoutes from './loans.routes';
import userRoutes from './users.routes';
import enviormentRoutes from './enviorments.routes';

const router = Router();

router.use('/loans', loanRoutes);
router.use('/users', userRoutes);
router.use('/enviorments', enviormentRoutes);

export default router;
