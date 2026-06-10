import status from 'http-status';
import AppError from '../../errors/appError';
import { auth } from '../../lib/auth';
import { ILoginType, IRegisterType } from './auth.validation';
import { prisma } from '../../lib/prisma';
import { TokenUtils } from '../../utils/tokenUtlits';
import { IRequestUser } from '../../interfaces';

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
};
const loginUser = async (payload: ILoginType) => {
  const { email, password } = payload;
  const data = await auth.api.signInEmail({
    body: {
      email,
      password,
    },
  });
  if (data.user.status === 'BLOCKED' || data.user.status === 'DELETED') {
    throw new AppError(
      status.FORBIDDEN,
      data.user.status === 'BLOCKED'
        ? 'User is blocked'
        : 'User account is deleted',
    );
  }
  const useData = {
    id: data.user.id,
    role: data.user.role,
    name: data.user.name,
    email: data.user.email,
    status: data.user.status,
  };
  const accessToken = TokenUtils.getAccessToken(useData);
  const refreshToken = TokenUtils.getRefreshToken(useData);

  return { ...data, accessToken, refreshToken };
};
const currentUser = async (payload: IRequestUser) => {
  const isUserExists = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: {
      patients: true,
    },
  });
  if (!isUserExists) {
    throw new AppError(status.NOT_FOUND, 'User not found');
  }
  return isUserExists;
};
export const authServices = {
  registerUser,
  loginUser,
  currentUser,
};
