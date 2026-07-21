/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from 'express';
import { envConfig } from '../../config/env';
import status from 'http-status';
import z from 'zod';
import { handleZodError } from '../errors/handleZodError';
import { TErrorResponse, TErrorSources } from '../interfaces/error.interface';

const globalErrorHandler = async (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const isDev = envConfig.NODE_ENV === 'development';
  if (isDev) {
    // console.error(err);
  }
  let statusCode: number = status.INTERNAL_SERVER_ERROR;
  let message: string = err.message || 'Internal Server Error';
  let errorSources: TErrorSources[] = [];
  let stack: string | undefined;
  if (err instanceof z.ZodError) {
    const simplifiedError = handleZodError(err);
    statusCode = simplifiedError.statusCode!;
    message = simplifiedError.message;
    errorSources = simplifiedError.errorSources || [];
    stack = err.stack;
  } else if ('statusCode' in err) {
    statusCode = (err as any).statusCode;
    message = err.message;
    stack = err.stack;
  }
  const errorResponse: TErrorResponse = {
    success: false,
    message,
    ...(errorSources.length > 0 && { errorSources }),
    ...(isDev && { stack }),
  };
  res.status(statusCode).json(errorResponse);
};
export default globalErrorHandler;
