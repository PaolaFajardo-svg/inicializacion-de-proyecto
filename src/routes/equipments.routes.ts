import { Router } from 'express';
import { EquipmentController } from '../controllers/equipments.controller';
import {
  validateCreateEquipmentPayload,
  validateEquipmentIdParam,
  validateEquipmentQuery,
  validateUpdateEquipmentPayload
} from '../middlewares/validateEquipment.middleware';

const router = Router();

router.get('/search', validateEquipmentQuery, EquipmentController.getEquipmentsByFilter);
router.post('/', validateCreateEquipmentPayload, EquipmentController.createEquipment);
router.get('/:id', validateEquipmentIdParam, EquipmentController.getEquipmentById);
router.patch('/:id', validateEquipmentIdParam, validateUpdateEquipmentPayload, EquipmentController.updateEquipment);

export default router;
