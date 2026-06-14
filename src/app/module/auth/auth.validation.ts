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
const changePasswordSchema = z.object({
  newPassword: z.string().min(6, 'password must be 6 character'),
  currentPassword: z.string().min(6, 'password must be 6 character'),
});
export type IRegisterType = z.infer<typeof registerSchema>;
// login
const loginSchema = z.object({
  email: z.email('invalid email address'),
  password: z.string().min(6, 'password must be 6 character'),
});
const verifyEmailSchema = z.object({
  email: z.email('invalid email address'),
  otp: z.string().min(6, 'otp must be 6 character'),
});
const forgetPasswordSchema = z.object({
  email: z.email('invalid email address'),
});
const resetPasswordSchema = z.object({
  email: z.email('invalid email address'),
  otp: z.string().min(6, 'otp must be 6 character'),
  newPassword: z.string().min(6, 'password must be 6 character'),
});
export type IChangePassword = z.infer<typeof changePasswordSchema>;
export type ILoginType = z.infer<typeof loginSchema>;
export type IVerifyEmailType = z.infer<typeof verifyEmailSchema>;
export type IForgetPasswordType = z.infer<typeof forgetPasswordSchema>;
export type IResetPasswordType = z.infer<typeof resetPasswordSchema>;
export const authValidation = {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  verifyEmailSchema,
  forgetPasswordSchema,
  resetPasswordSchema,
};
