import status from 'http-status';
import { catchAsync } from '../../../shared/catchAsync';
import { sendResponse } from '../../../shared/sendResponse';
import { doctorService } from './doctor.service';

const registerDoctor = catchAsync(async (req, res) => {
  // console.log('payload', req.body);
  const result = await doctorService.doctorRegister(req.body);
  sendResponse(res, {
    statusCode: status.CREATED,
    success: true,
    message: 'Doctor registration done',
    data: result,
  });
});

export const doctorController = {
  registerDoctor,
};
