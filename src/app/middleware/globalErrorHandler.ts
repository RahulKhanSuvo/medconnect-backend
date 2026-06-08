/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from 'express';
import { envConfig } from '../../config/env';
import status from 'http-status';

const globalErrorHandler = async (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const isDev = envConfig.NODE_ENV === 'development';
  if (isDev) {
    console.error(err);
  }

  res.status(status.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: 'error form global',
  });
};
export default globalErrorHandler;
