import { Router } from 'express';
import { IncidentController } from '../controllers/incidents.controller';

const router = Router();

router.post('/', IncidentController.createIncident);
router.get('/', IncidentController.getIncidentHistory);
router.get('/:id', IncidentController.getIncidentById);
router.patch('/:id', IncidentController.updateIncidentStatus);

export default router;
