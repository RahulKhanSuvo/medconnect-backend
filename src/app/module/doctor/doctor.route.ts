import { Router } from 'express';
import { doctorController } from './doctor.controller';

const router = Router();
router.post('/register', doctorController.registerDoctor);
export const doctorRouter = router;
