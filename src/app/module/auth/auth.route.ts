import { Router } from 'express';
import { authController } from './auth.controller';
import { validateRequest } from '../../middleware/validateRequest';
import { authValidation } from './auth.validation';

const router = Router();
router.post(
  '/register',
  validateRequest(authValidation.registerSchema),
  authController.registerUser,
);
router.post('/login', authController.loginUser);
export const authRoutes = router;
