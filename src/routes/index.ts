import { Router } from 'express';
import loanRoutes from './loans.routes';
import userRoutes from './users.routes';

const router = Router();

router.use('/loans', loanRoutes);
router.use('/users', userRoutes);

export default router;
