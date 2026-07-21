import z from 'zod';

const doctorRegister = z.object({
  name: z.string(),
  email: z.email('invalid email'),
  password: z.string(),
  nationality: z.string(),
  phoneNumber: z.string(),
  LicenseNumber: z.string(),
  experience: z.string(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  certificate: z.string(),
  qualifications: z.string(),
});
export type IDoctorPaylod = z.infer<typeof doctorRegister>;
export const doctorSchema = {
  doctorRegister,
};
