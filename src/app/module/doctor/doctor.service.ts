import { auth } from '../../lib/auth';
import { prisma } from '../../lib/prisma';
import { IDoctorPaylod } from './doctor.validation';

const doctorRegister = async (payload: IDoctorPaylod) => {
  const {
    name,
    email,
    password,
    LicenseNumber,
    certificate,
    qualifications,
    experience,
    gender,
  } = payload;
  const data = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
    },
  });
  try {
    const user = await prisma.$transaction(async (atx) => {
      const userData = await atx.doctor.create({
        data: {
          userId: data.user.id,
          name,
          email,
          LicenseNumber,
          certificate,
          qualifications,
          experience,
          gender,
          appointmentFee: 0,
          profilePhoto: null,
        },
      });
      return userData;
    });
    return user;
  } catch (error) {
    console.error('Error: error message', error);
    await prisma.user.delete({
      where: {
        id: data.user.id,
      },
    });
  }
};
export const doctorService = {
  doctorRegister,
};
