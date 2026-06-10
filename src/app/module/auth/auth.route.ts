import { Router } from 'express';
import { authController } from './auth.controller';
import { validateRequest } from '../../middleware/validateRequest';
import { authValidation } from './auth.validation';
import { checkAuth } from '../../middleware/checkAuth';
import { Role } from '../../../generated/prisma/enums';

const router = Router();
router.post(
  '/register',
  validateRequest(authValidation.registerSchema),
  authController.registerUser,
);
router.post(
  '/login',
  validateRequest(authValidation.loginSchema),
  authController.loginUser,
);
router.get('/me', checkAuth(Role.PATIENT), authController.currentUser);
export const authRoutes = router;
