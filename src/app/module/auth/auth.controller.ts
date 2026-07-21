import status from 'http-status';
import { sendResponse } from '../../../shared/sendResponse';
import { authServices } from './auth.service';
import { catchAsync } from '../../../shared/catchAsync';
import { tokenUtils } from '../../utils/tokenUtils';
import AppError from '../../errors/appError';
import { CookieUtils } from '../../utils/cookies';
import { envConfig } from '../../../config/env';
import { auth } from '../../lib/auth';

const registerUser = catchAsync(async (req, res) => {
  // console.log(req.body);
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

// /api/v1/auth/login/google?redirect=/profile
const googleLogin = catchAsync((req, res) => {
  const redirectPath =
    typeof req.query.redirect === 'string' ? req.query.redirect : '/dashboard';

  const encodedRedirectPath = encodeURIComponent(redirectPath);

  const callbackURL = `${envConfig.BETTER_AUTH_URL}/api/v1/auth/google/success?redirect=${encodedRedirectPath}`;

  res.render('googleRedirect', {
    callbackURL: callbackURL,
    betterAuthUrl: envConfig.BETTER_AUTH_URL,
  });
});
const googleLoginSuccess = catchAsync(async (req, res) => {
  const redirectPath =
    typeof req.query.redirect === 'string' ? req.query.redirect : '/dashboard';

  const sessionToken = req.cookies['better-auth.session_token'];

  if (!sessionToken) {
    return res.redirect(`${envConfig.FRONTEND_URL}/login?error=oauth_failed`);
  }

  const session = await auth.api.getSession({
    headers: {
      Cookie: `better-auth.session_token=${sessionToken}`,
    },
  });

  if (!session) {
    return res.redirect(
      `${envConfig.FRONTEND_URL}/login?error=no_session_found`,
    );
  }

  if (session && !session.user) {
    return res.redirect(`${envConfig.FRONTEND_URL}/login?error=no_user_found`);
  }

  const result = await authServices.googleLoginSuccess(session);

  const { accessToken, refreshToken } = result;

  tokenUtils.setAccessTokenOnCookie(res, accessToken);
  tokenUtils.setRefreshTokenOnCookie(res, refreshToken);
  // ?redirect=//profile -> /profile
  const isValidRedirectPath =
    redirectPath.startsWith('/') && !redirectPath.startsWith('//');
  const finalRedirectPath = isValidRedirectPath ? redirectPath : '/dashboard';

  res.redirect(`${envConfig.FRONTEND_URL}${finalRedirectPath}`);
});
const handleOAuthError = catchAsync((req, res) => {
  const error = (req.query.error as string) || 'oauth_failed';
  res.redirect(`${envConfig.FRONTEND_URL}/login?error=${error}`);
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
  googleLoginSuccess,
  handleOAuthError,
};
