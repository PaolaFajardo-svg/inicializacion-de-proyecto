import { Router } from 'express';
import { RoomController } from '../controllers/enviorments.controller';
import {
  validateCreateRoomPayload,
  validateRoomIdParam,
  validateRoomQuery,
  validateUpdateRoomPayload
} from '../middlewares/validateEnviorment.middleware';

const router = Router();

router.get('/search', validateRoomQuery, RoomController.getRoomsByFilter);
router.post('/', validateCreateRoomPayload, RoomController.createRoom);
router.get('/:id', validateRoomIdParam, RoomController.getRoomById);
router.patch('/:id', validateRoomIdParam, validateUpdateRoomPayload, RoomController.updateRoom);

export default router;
