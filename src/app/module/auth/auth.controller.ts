import status from 'http-status';
import { catchAcync } from '../../../shared/catchAsync';
import { sendResponse } from '../../../shared/sendResponse';

const registerUser = catchAcync(async (req, res) => {
  sendResponse(res, {
    statusCode: status.CREATED,
    success: true,
    message: 'register done',
  });
});
export const authController = {
  registerUser,
};
