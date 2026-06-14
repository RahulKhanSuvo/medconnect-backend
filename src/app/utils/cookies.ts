import { CookieOptions, Request, Response } from 'express';
import { envConfig } from '../../config/env';

const setACookie = (
  res: Response,
  key: string,
  value: string,
  options: CookieOptions,
) => {
  res.cookie(key, value, options);
};
const getACookie = (req: Request, key: string) => {
  return req.cookies[key];
};
const clearCookie = (
  res: Response,
  key: string,
  options: CookieOptions = {
    httpOnly: true,
    secure: envConfig.NODE_ENV === 'production',
    sameSite: envConfig.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  },
) => {
  res.clearCookie(key, options);
};
export const CookieUtils = {
  setACookie,
  clearCookie,
  getACookie,
};
