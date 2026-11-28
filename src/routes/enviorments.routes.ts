import { Router } from 'express';
import { RoomController } from '../controllers/enviorments.controller';

const router = Router();

router.get('/search', RoomController.getRoomsByFilter);
router.post('/', RoomController.createRoom);
router.get('/:id', RoomController.getRoomById);
router.patch('/:id', RoomController.updateRoom);

export default router;
