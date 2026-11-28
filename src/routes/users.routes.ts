import { Router } from 'express';
import { UserController } from '../controllers/users.controller';
import {
  validateCreateUserPayload,
  validateUpdateUserPayload,
  validateUserIdParam,
  validateUserQuery
} from '../middlewares/validateUser.middleware';

const router = Router();

router.get('/search', validateUserQuery, UserController.getUsersByFilter);
router.post('/', validateCreateUserPayload, UserController.createUser);
router.get('/:id', validateUserIdParam, UserController.getUserById);
router.patch('/:id', validateUserIdParam, validateUpdateUserPayload, UserController.updateUser);
router.delete('/:id', validateUserIdParam, UserController.deleteUser);

export default router;
