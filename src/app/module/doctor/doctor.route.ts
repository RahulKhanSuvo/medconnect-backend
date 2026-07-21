import { Router } from 'express';
import { doctorController } from './doctor.controller';
import { validateRequest } from '../../middleware/validateRequest';
import { doctorSchema } from './doctor.validation';

const router = Router();
router.post(
  '/register',
  validateRequest(doctorSchema.doctorRegister),
  doctorController.registerDoctor,
);
export const doctorRouter = router;
