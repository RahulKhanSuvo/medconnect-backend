import z from 'zod';

const doctorRegister = z.object({
  name: z.string(),
  email: z.email('invalid email'),
  nationality: z.string(),
  phoneNumber: z.string(),
  LicenseNumber: z.string(),
});
export const doctorSchema = {
  doctorRegister,
};
