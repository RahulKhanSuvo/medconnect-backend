import status from 'http-status';
import { catchAcync } from '../../../shared/catchAsync';
import { sendResponse } from '../../../shared/sendResponse';
import { authServices } from './auth.service';

const registerUser = catchAcync(async (req, res) => {
  console.log(req.body);
  const result = await authServices.registerUser(req.body);
  sendResponse(res, {
    statusCode: status.CREATED,
    success: true,
    message: 'register done',
    data: result,
  });
});
const loginUser = catchAcync(async (req, res) => {
  console.log(req.body);
  const result = await authServices.loginUser(req.body);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'login done',
    data: result,
  });
});

export const authController = {
  registerUser,
  loginUser,
};
