import z from 'zod';
import { Role } from '../../../generated/prisma/enums';

const loginSchema = z.object({
  email: z.email('invalid email'),
  password: z.string().min(6, 'password must be 6 character'),
  role: z.enum([Role.CLINIC, Role.DOCTOR, Role.NURSE, Role.SUPER_ADMIN]),
});
export const authValidation = {
  loginSchema,
};
