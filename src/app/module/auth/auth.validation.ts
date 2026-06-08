import z from 'zod';
import { Role } from '../../../generated/prisma/enums';

const registerSchema = z.object({
  name: z.string(),
  email: z.email('invalid email'),
  password: z.string().min(6, 'password must be 6 character'),
  role: z.enum([
    Role.PATIENT,
    Role.CLINIC,
    Role.DOCTOR,
    Role.NURSE,
    Role.SUPER_ADMIN,
  ]),
});
export type IRegisterType = z.infer<typeof registerSchema>;
// login
const loginSchema = z.object({
  email: z.email('invalid email address'),
  password: z.string().min(6, 'password must be 6 character'),
});
export type ILoginType = z.infer<typeof loginSchema>;
export const authValidation = {
  registerSchema,
  loginSchema,
};
