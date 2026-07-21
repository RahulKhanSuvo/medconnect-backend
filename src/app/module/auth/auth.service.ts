/* eslint-disable @typescript-eslint/no-explicit-any */
import status from 'http-status';
import AppError from '../../errors/appError';
import { auth } from '../../lib/auth';
import { IChangePassword, ILoginType, IRegisterType } from './auth.validation';
import { prisma } from '../../lib/prisma';
import { tokenUtils } from '../../utils/tokenUtils';
import { IRequestUser } from '../../interfaces';
import { JwtUtils } from '../../utils/jwtUtils';
import { envConfig } from '../../../config/env';
import { JwtPayload } from 'jsonwebtoken';
import ms, { StringValue } from 'ms';
import { Role } from '../../../generated/prisma/enums';
const registerUser = async (payload: IRegisterType) => {
  const { name, email, password } = payload;
  const data = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
      role: Role.PATIENT,
      isVerified: true,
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
  if (!data.user.isVerified) {
    throw new AppError(status.UNAUTHORIZED, 'User is not verified');
  }
  const useData = {
    id: data.user.id,
    role: data.user.role,
    name: data.user.name,
    email: data.user.email,
    status: data.user.status,
  };
  const accessToken = tokenUtils.getAccessToken(useData);
  const refreshToken = tokenUtils.getRefreshToken(useData);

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
// new token
const getNewToken = async (refreshToken: string, sessionToken: string) => {
  const isSessionTokenExists = await prisma.session.findUnique({
    where: { token: sessionToken },
    include: { user: true },
  });
  if (!isSessionTokenExists)
    throw new AppError(status.UNAUTHORIZED, 'Invalid session token');
  const verifiedRefreshToken = JwtUtils.verifyToken(
    refreshToken,
    envConfig.REFRESH_TOKEN_SECRET,
  );
  if (!verifiedRefreshToken.success && verifiedRefreshToken.error) {
    throw new AppError(status.UNAUTHORIZED, 'Invalid refresh token');
  }
  const data = verifiedRefreshToken.data as JwtPayload;

  if (data.id !== isSessionTokenExists.user.id) {
    throw new AppError(
      status.UNAUTHORIZED,
      'Invalid refresh token for this session.',
    );
  }

  const useData = {
    id: data.id,
    role: data.role,
    name: data.name,
    email: data.email,
    status: data.status,
  };
  const newAccessToken = tokenUtils.getAccessToken(useData);
  const newRefreshToken = tokenUtils.getRefreshToken(useData);
  const { token } = await prisma.session.update({
    where: {
      token: sessionToken,
    },
    data: {
      token: sessionToken,
      expiresAt: new Date(
        Date.now() + ms(envConfig.BATTER_AUTH_SESSION_EXPIRE_IN as StringValue),
      ),
      updatedAt: new Date(),
    },
  });
  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    sessionToken: token,
  };
};
const changePassword = async (
  payload: IChangePassword,
  sessionToken: string,
) => {
  const session = await auth.api.getSession({
    headers: new Headers({
      Authorization: `Bearer ${sessionToken}`,
    }),
  });
  if (!session) {
    throw new AppError(status.UNAUTHORIZED, 'Invalid Session');
  }
  const result = await auth.api.changePassword({
    body: {
      currentPassword: payload.currentPassword,
      newPassword: payload.newPassword,
      revokeOtherSessions: true,
    },
    headers: new Headers({
      Authorization: `Bearer ${sessionToken}`,
    }),
  });
  const userData = {
    id: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
    status: session.user.status,
  };
  const accessToken = tokenUtils.getAccessToken(userData);

  const refreshToken = tokenUtils.getRefreshToken(userData);
  if (!result) {
    throw new AppError(status.BAD_REQUEST, 'Failed to change password');
  }

  return {
    accessToken,
    refreshToken,
    token: result.token,
  };
};
const logOut = async (sessionToken: string) => {
  const result = await auth.api.signOut({
    headers: new Headers({
      Authorization: `Bearer ${sessionToken}`,
    }),
  });
  if (!result) throw new AppError(status.BAD_REQUEST, 'Logout failed');
  return result;
};
const verifyEmail = async (email: string, otp: string) => {
  const result = await auth.api.verifyEmailOTP({
    body: {
      email,
      otp,
    },
  });
  if (!result.status)
    throw new AppError(status.BAD_REQUEST, 'Failed to verify email');
  if (result.status && !result.user.emailVerified) {
    await prisma.user.update({
      where: {
        id: result.user.id,
      },
      data: {
        emailVerified: true,
      },
    });
  }
};
const forgetPassword = async (email: string) => {
  const isUserExists = await prisma.user.findUnique({
    where: { email },
  });
  if (!isUserExists) throw new AppError(status.NOT_FOUND, 'User not found');
  if (isUserExists.status === 'DELETED')
    throw new AppError(status.FORBIDDEN, 'User is deleted');
  if (isUserExists.status === 'BLOCKED')
    throw new AppError(status.FORBIDDEN, 'User is blocked');
  if (!isUserExists.emailVerified)
    throw new AppError(status.FORBIDDEN, 'Email is not verified');
  await auth.api.forgetPasswordEmailOTP({
    body: {
      email,
    },
  });
};
const resetPassword = async (
  email: string,
  otp: string,
  newPassword: string,
) => {
  const isUserExists = await prisma.user.findUnique({
    where: { email },
  });
  if (!isUserExists) throw new AppError(status.NOT_FOUND, 'User not found');
  if (isUserExists.status === 'DELETED')
    throw new AppError(status.FORBIDDEN, 'User is deleted');
  if (isUserExists.status === 'BLOCKED')
    throw new AppError(status.FORBIDDEN, 'User is blocked');
  if (!isUserExists.emailVerified)
    throw new AppError(status.FORBIDDEN, 'Email is not verified');
  const result = await auth.api.resetPasswordEmailOTP({
    body: {
      email,
      otp,
      password: newPassword,
    },
  });
  if (!result)
    throw new AppError(status.BAD_REQUEST, 'Failed to reset password');
};

const googleLoginSuccess = async (session: Record<string, any>) => {
  const isPatientExists = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
  });

  if (!isPatientExists) {
    await prisma.patient.create({
      data: {
        userId: session.user.id,
        name: session.user.name,
        email: session.user.email,
      },
    });
  }

  const accessToken = tokenUtils.getAccessToken({
    id: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
    status: session.user.status,
  });

  const refreshToken = tokenUtils.getRefreshToken({
    id: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
    status: session.user.status,
  });

  return {
    accessToken,
    refreshToken,
  };
};
export const authServices = {
  registerUser,
  loginUser,
  currentUser,
  getNewToken,
  changePassword,
  logOut,
  verifyEmail,
  forgetPassword,
  resetPassword,
  googleLoginSuccess,
};
