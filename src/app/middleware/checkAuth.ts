/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from 'express';
import status from 'http-status';

import { CookieUtils } from '../utils/cookies';
import { prisma } from '../lib/prisma';
import { Role, userStatus } from '../../generated/prisma/enums';
import AppError from '../errors/appError';
import { envConfig } from '../../config/env';
import { JwtUtils } from '../utils/jwtUtils';
export const checkAuth =
  (...authRoles: Role[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      //Session Token Verification
      const sessionToken = CookieUtils.getACookie(
        req,
        'better-auth.session_token',
      );

      if (!sessionToken) {
        throw new AppError(
          status.UNAUTHORIZED,
          'Unauthorized access! No session token provided.',
        );
      }
      const sessionExists = await prisma.session.findFirst({
        where: {
          token: sessionToken,
          expiresAt: {
            gt: new Date(),
          },
        },
        include: {
          user: true,
        },
      });
      if (!sessionExists)
        throw new AppError(
          status.UNAUTHORIZED,
          'Unauthorized access! No session found',
        );

      if (sessionExists && sessionExists.user) {
        const user = sessionExists.user;

        const now = new Date();
        const expiresAt = new Date(sessionExists.expiresAt);
        const createdAt = new Date(sessionExists.createdAt);

        const sessionLifeTime = expiresAt.getTime() - createdAt.getTime();
        const timeRemaining = expiresAt.getTime() - now.getTime();
        const percentRemaining = (timeRemaining / sessionLifeTime) * 100;

        if (percentRemaining < 20) {
          res.setHeader('X-Session-Refresh', 'true');
          res.setHeader('X-Session-Expires-At', expiresAt.toISOString());
          res.setHeader('X-Time-Remaining', timeRemaining.toString());

          console.log('Session Expiring Soon!!');
        }

        if (
          user.status === userStatus.BLOCKED ||
          user.status === userStatus.DELETED
        ) {
          throw new AppError(
            status.UNAUTHORIZED,
            'Unauthorized access! User is not active.',
          );
        }

        if (authRoles.length > 0 && !authRoles.includes(user.role)) {
          throw new AppError(
            status.FORBIDDEN,
            'Forbidden access! You do not have permission to access this resource.',
          );
        }

        req.user = {
          userId: user.id,
          role: user.role,
          email: user.email,
        };
      }

      const accessToken = CookieUtils.getACookie(req, 'accessToken');

      if (!accessToken) {
        throw new AppError(
          status.UNAUTHORIZED,
          'Unauthorized access! No access token provided.',
        );
      }
      //Access Token Verification

      const verifiedToken = JwtUtils.verifyToken(
        accessToken,
        envConfig.ACCESS_TOKEN_SECRET,
      );

      if (!verifiedToken.success) {
        throw new AppError(
          status.UNAUTHORIZED,
          'Unauthorized access! Invalid access token.',
        );
      }

      if (
        verifiedToken.data?.id !== sessionExists.user.id &&
        verifiedToken.data?.userId !== sessionExists.user.id
      ) {
        throw new AppError(
          status.UNAUTHORIZED,
          'Unauthorized access! Access token does not match session.',
        );
      }

      if (!verifiedToken.success) {
        throw new AppError(
          status.UNAUTHORIZED,
          'Unauthorized access! Invalid access token.',
        );
      }

      if (
        authRoles.length > 0 &&
        !authRoles.includes(verifiedToken.data!.role as Role)
      ) {
        throw new AppError(
          status.FORBIDDEN,
          'Forbidden access! You do not have permission to access this resource.',
        );
      }

      next();
    } catch (error: any) {
      next(error);
    }
  };
