import status from 'http-status';
import { sendResponse } from '../../../shared/sendResponse';
import { authServices } from './auth.service';
import { catchAsync } from '../../../shared/catchAsync';
import { TokenUtils } from '../../utils/tokenUtils';

const registerUser = catchAsync(async (req, res) => {
  console.log(req.body);
  const result = await authServices.registerUser(req.body);
  sendResponse(res, {
    statusCode: status.CREATED,
    success: true,
    message: 'register done',
    data: result,
  });
});
const loginUser = catchAsync(async (req, res) => {
  console.log(req.body);
  const result = await authServices.loginUser(req.body);
  const { accessToken, refreshToken, token, ...data } = result;

  TokenUtils.setAccessTokenOnCookie(res, accessToken);
  TokenUtils.setRefreshTokenOnCookie(res, refreshToken);
  TokenUtils.setBatterAuthSessionOnCookie(res, token);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'login done',
    data: {
      token,
      accessToken,
      refreshToken,
      ...data,
    },
  });
});
const currentUser = catchAsync(async (req, res) => {
  const user = req.user;
  console.log({ user });
  const result = await authServices.currentUser(user);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Current user retrieved successfully',
    data: result,
  });
});

export const authController = {
  registerUser,
  loginUser,
  currentUser,
};
