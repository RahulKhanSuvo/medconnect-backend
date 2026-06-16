import { Router } from 'express';
import { authController } from './auth.controller';
import { validateRequest } from '../../middleware/validateRequest';
import { authValidation } from './auth.validation';
import { checkAuth } from '../../middleware/checkAuth';
import { authRateLimiter } from '../../middleware/rateLimiter';
import { Role } from '../../../generated/prisma/enums';

const router = Router();
router.post(
  '/register',
  authRateLimiter,
  validateRequest(authValidation.registerSchema),
  authController.registerUser,
);
router.post(
  '/login',
  authRateLimiter,
  validateRequest(authValidation.loginSchema),
  authController.loginUser,
);
router.get('/me', checkAuth(), authController.currentUser);
router.post('/refresh-token', authController.newToken);
router.post(
  '/change-password',
  checkAuth(
    Role.CLINIC,
    Role.DOCTOR,
    Role.NURSE,
    Role.PATIENT,
    Role.SUPER_ADMIN,
  ),
  validateRequest(authValidation.changePasswordSchema),
  authController.changePassword,
);
router.post(
  '/logout',
  checkAuth(
    Role.CLINIC,
    Role.DOCTOR,
    Role.NURSE,
    Role.PATIENT,
    Role.SUPER_ADMIN,
  ),
  authController.logOut,
);
router.post(
  '/verify-email',
  validateRequest(authValidation.verifyEmailSchema),
  authController.verifyEmail,
);
router.post(
  '/forget-password',
  validateRequest(authValidation.forgetPasswordSchema),
  authController.forgetPassword,
);
router.post(
  '/reset-password',
  validateRequest(authValidation.resetPasswordSchema),
  authController.resetPassword,
);
router.get('/login/google', authController.googleLogin);
router.get('/login/google/success', authController.googleLoginSuccess);
router.get('/login/google/error', authController.handleOAuthError);
// also support direct callbacks at /api/v1/auth/google/*
router.get('/google/success', authController.googleLoginSuccess);
router.get('/google/error', authController.handleOAuthError);
export const authRoutes = router;
