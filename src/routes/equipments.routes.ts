import { Router } from 'express';
import { EquipmentController } from '../controllers/equipments.controller';

const router = Router();

router.get('/search', EquipmentController.getEquipmentsByFilter);
router.post('/', EquipmentController.createEquipment);
router.get('/:id', EquipmentController.getEquipmentById);
router.patch('/:id', EquipmentController.updateEquipment);

export default router;
