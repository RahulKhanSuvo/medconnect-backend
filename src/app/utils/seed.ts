import { envConfig } from '../../config/env';
import { Role } from '../../generated/prisma/enums';
import { auth } from '../lib/auth';
import { prisma } from '../lib/prisma';

export const seedSuperAdmin = async () => {
  try {
    const isAdminExist = await prisma.user.findFirst({
      where: {
        role: Role.SUPER_ADMIN,
      },
    });
    if (isAdminExist) {
      console.log('Super admin already exist');
      return;
    }
    const signUpSuperAdmin = await auth.api.signUpEmail({
      body: {
        name: 'Super Admin',
        role: Role.SUPER_ADMIN,
        email: envConfig.SUPER_ADMIN_EMAIL,
        password: envConfig.SUPER_ADMIN_PASSWORD,
        rememberMe: false,
        isVerified: true,
        needPasswordChange: false,
      },
    });
    await prisma.user.update({
      where: {
        id: signUpSuperAdmin.user.id,
      },
      data: {
        emailVerified: true,
      },
    });
    const admin = await prisma.user.findFirst({
      where: {
        email: signUpSuperAdmin.user.email,
      },
    });
    console.log('superAdmin create successfully', admin);
  } catch (error) {
    console.error('Error: error message', error);
    await prisma.user.delete({
      where: {
        email: envConfig.SUPER_ADMIN_EMAIL,
      },
    });
  }
};
