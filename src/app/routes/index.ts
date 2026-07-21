import { Router } from 'express';
import { authRoutes } from '../module/auth/auth.route';
import { doctorRouter } from '../module/doctor/doctor.route';

const router = Router();
router.use('/auth', authRoutes);
router.use('/doctor', doctorRouter);
export const appRouter = router;
