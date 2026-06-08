import status from 'http-status';
import AppError from '../../errors/appError';
import { auth } from '../../lib/auth';
// import { prisma } from '../../lib/prisma';
import { IRegisterType } from './auth.validation';
import { prisma } from '../../lib/prisma';

const registerUser = async (payload: IRegisterType) => {
  const { name, email, password, role } = payload;
  const data = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
      role,
    },
  });
  try {
    const user = await prisma.$transaction(async (tx) => {
      const createUser = await tx.patient.create({
        data: {
          userId: data.user.id,
          name,
          email,
        },
      });
      return createUser;
    });
    return user;
  } catch (error) {
    await prisma.user.delete({
      where: {
        id: data.user.id,
      },
    });
    throw new AppError(status.NOT_FOUND, 'register failed', { cause: error });
  }
  return data;
};
const loginUser = async (payload: { email: string; password: string }) => {
  const { email, password } = payload;
  const data = await auth.api.signInEmail({
    body: {
      email,
      password,
    },
  });
  return data;
};
export const authServices = {
  registerUser,
  loginUser,
};
