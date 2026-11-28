import { Router } from 'express';
import { IncidentController } from '../controllers/incidents.controller';
import {
  validateCreateIncidentPayload,
  validateIncidentIdParam,
  validateIncidentQuery,
  validateIncidentStatusPayload
} from '../middlewares/validateIncident.middleware';

const router = Router();

router.post('/', validateCreateIncidentPayload, IncidentController.createIncident);
router.get('/', validateIncidentQuery, IncidentController.getIncidentHistory);
router.get('/:id', validateIncidentIdParam, IncidentController.getIncidentById);
router.patch('/:id', validateIncidentIdParam, validateIncidentStatusPayload, IncidentController.updateIncidentStatus);

export default router;
