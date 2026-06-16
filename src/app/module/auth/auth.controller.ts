import status from 'http-status';
import { sendResponse } from '../../../shared/sendResponse';
import { authServices } from './auth.service';
import { catchAsync } from '../../../shared/catchAsync';
import { tokenUtils } from '../../utils/tokenUtils';
import AppError from '../../errors/appError';
import { CookieUtils } from '../../utils/cookies';
import { envConfig } from '../../../config/env';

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

  tokenUtils.setAccessTokenOnCookie(res, accessToken);
  tokenUtils.setRefreshTokenOnCookie(res, refreshToken);
  tokenUtils.setBatterAuthSessionOnCookie(res, token);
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
  const result = await authServices.currentUser(user);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Current user retrieved successfully',
    data: result,
  });
});
const newToken = catchAsync(async (req, res) => {
  const oldRefreshToken = req.cookies.refreshToken;
  const oldSessionToken = req.cookies['better-auth.session_token'];
  if (!oldRefreshToken || !oldSessionToken)
    throw new AppError(
      status.BAD_REQUEST,
      'Session token and refresh token are required',
    );
  const result = await authServices.getNewToken(
    oldRefreshToken,
    oldSessionToken,
  );
  const { accessToken, refreshToken, sessionToken } = result;
  tokenUtils.setAccessTokenOnCookie(res, accessToken);
  tokenUtils.setRefreshTokenOnCookie(res, refreshToken);
  tokenUtils.setBatterAuthSessionOnCookie(res, sessionToken);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Tokens changed successfully',
    data: result,
  });
});
// change password
const changePassword = catchAsync(async (req, res) => {
  const sessionToken = req.cookies['better-auth.session_token'];
  if (!sessionToken)
    throw new AppError(status.BAD_REQUEST, 'Session token is required');
  const result = await authServices.changePassword(req.body, sessionToken);
  const { accessToken, refreshToken, token } = result;
  tokenUtils.setAccessTokenOnCookie(res, accessToken);
  tokenUtils.setRefreshTokenOnCookie(res, refreshToken);
  tokenUtils.setBatterAuthSessionOnCookie(res, token!);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Password change successfully',
    data: result,
  });
});
// logout
const logOut = catchAsync(async (req, res) => {
  const sessionToken = req.cookies['better-auth.session_token'];
  if (!sessionToken)
    throw new AppError(status.BAD_REQUEST, 'Session token is required');
  const result = await authServices.logOut(sessionToken);
  CookieUtils.clearCookie(res, 'accessToken');
  CookieUtils.clearCookie(res, 'refreshToken');
  CookieUtils.clearCookie(res, 'better-auth.session_token');
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Logout successfully',
    data: result,
  });
});
// email verification
const verifyEmail = catchAsync(async (req, res) => {
  const { email, otp } = req.body;
  await authServices.verifyEmail(email, otp);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Email verified successfully',
  });
});
const forgetPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  await authServices.forgetPassword(email);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Password reset email sent successfully',
  });
});
const resetPassword = catchAsync(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  await authServices.resetPassword(email, otp, newPassword);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Password reset successfully',
  });
});
const googleLogin = catchAsync((req, res) => {
  const redirectPath = req.query.redirect || '/dashboard';

  const encodedRedirectPath = encodeURIComponent(redirectPath as string);

  const callbackURL = `${envConfig.BETTER_AUTH_URL}/api/v1/auth/google/success?redirect=${encodedRedirectPath}`;

  res.render('googleRedirect', {
    callbackURL: callbackURL,
    betterAuthUrl: envConfig.BETTER_AUTH_URL,
  });
});
const loginGoogleCallback = catchAsync((req, res) => {
  const token = req.query.token as string;
  if (!token) {
    return res.redirect('/login?error=Token is missing');
  }

  res.render('googleSuccess', {
    accessToken: token,
    betterAuthUrl: envConfig.BETTER_AUTH_URL,
  });
});
export const authController = {
  registerUser,
  loginUser,
  currentUser,
  newToken,
  changePassword,
  logOut,
  verifyEmail,
  forgetPassword,
  resetPassword,
  googleLogin,
  loginGoogleCallback,
};
