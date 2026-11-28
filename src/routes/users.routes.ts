import { Router } from 'express';
import { UserController } from '../controllers/users.controller';

const router = Router();

router.get('/search', UserController.getUsersByFilter);
router.post('/', UserController.createUser);
router.get('/:id', UserController.getUserById);
router.patch('/:id', UserController.updateUser);
router.delete('/:id', UserController.deleteUser);

export default router;
