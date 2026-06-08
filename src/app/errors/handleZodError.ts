import z from 'zod';
import { envConfig } from '../../config/env';
import status from 'http-status';
import { TErrorSources } from '../interfaces/error.interface';

export const handleZodError = (err: z.ZodError) => {
  const statusCode = status.BAD_REQUEST;
  const message = 'Validation Error';
  const errorSources: TErrorSources[] = [];
  err.issues.forEach((issue) => {
    errorSources.push({
      path: issue.path.join('.') || 'Unknown Path',
      message: issue.message,
    });
  });
  return {
    success: false,
    message,
    errorSources,
    statusCode,
    error: envConfig.NODE_ENV === 'development' ? err.message : null,
  };
};
