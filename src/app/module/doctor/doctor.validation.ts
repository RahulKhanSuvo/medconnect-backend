import z from 'zod';

const doctorRegister = z.object({
  name: z.string(),
  email: z.email('invalid email'),
  nationality: z.string(),
  phoneNumber: z.string(),
  LicenseNumber: z.string(),
  experience: z.string(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  certificate: z.string(),
  qualifications: z.string(),
});
export const doctorSchema = {
  doctorRegister,
};
