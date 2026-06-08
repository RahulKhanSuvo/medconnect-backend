import status from 'http-status';
import AppError from '../../errors/appError';
import { auth } from '../../lib/auth';
// import { prisma } from '../../lib/prisma';
import { Role } from '../../../generated/prisma/enums';

const registerUser = async (payload: {
  name: string;
  email: string;
  password: string;
  role: Role;
}) => {
  const { name, email, password, role } = payload;
  const data = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
      role,
    },
  });
  if (!data.user)
    throw new AppError(status.INTERNAL_SERVER_ERROR, 'Fail to create user');
  //   try {
  //     const user = await prisma.$transaction(async (tx) => {
  //   const createUser=await tx.p
  // })
  //   } catch (error) {

  //   }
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
