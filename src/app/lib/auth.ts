import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prisma } from './prisma';
import { envConfig } from '../../config/env';
import { Role, userStatus } from '../../generated/prisma/enums';
import { bearer, emailOTP } from 'better-auth/plugins';
import { sendEmail } from '../utils/email';
import ms from 'ms';
export const auth = betterAuth({
  baseURL: envConfig.BETTER_AUTH_URL,
  secret: envConfig.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: true,
        defaultValue: Role.PATIENT,
      },
      status: {
        type: 'string',
        required: true,
        defaultValue: userStatus.ACTIVE,
      },
      needPasswordChange: {
        type: 'boolean',
        required: true,
        defaultValue: false,
      },
      isVerified: {
        type: 'boolean',
        required: true,
        defaultValue: false,
      },
    },
  },
  socialProviders: {
    google: {
      clientId: envConfig.GOOGLE_CLIENT_ID!,
      clientSecret: envConfig.GOOGLE_CLIENT_SECRET!,
      mapProfileToUser: () => {
        return {
          role: Role.PATIENT,
          status: userStatus.ACTIVE,
          needPasswordChange: false,
          emailVerified: true,
          isDeleted: false,
          deletedAt: null,
        };
      },
    },
  },
  emailVerification: {
    sendOnSignIn: true,
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
  },
  plugins: [
    bearer(),
    emailOTP({
      overrideDefaultEmailVerification: true,
      async sendVerificationOTP({ email, otp, type }) {
        if (type === 'email-verification') {
          const user = await prisma.user.findFirst({
            where: { email },
          });
          if (!user) {
            console.error(
              `User with email ${email} not found. Cannot send verification OTP.`,
            );
            return;
          }
          if (user.role === Role.SUPER_ADMIN) {
            return;
          }
          if (user && !user.emailVerified) {
            console.log(`Sending verification OTP to ${email}`);
            await sendEmail({
              to: email,
              subject: 'Verify your email',
              templateName: 'otp',
              templateData: {
                name: user.name,
                otp,
              },
            });
          } else {
            throw new Error('User is already verified');
          }
        }
        if (type === 'forget-password') {
          const user = await prisma.user.findFirst({
            where: { email },
          });

          if (!user) {
            console.error(
              `User with email ${email} not found. Cannot send verification OTP.`,
            );
            return;
          }

          if (user) {
            console.log(`Sending verification OTP to ${email}`);
            await sendEmail({
              to: email,
              subject: 'Forget your password',
              templateName: 'otp',
              templateData: {
                name: user.name,
                otp,
              },
            });
          }
        }
      },
      expiresIn: 2 * 60,
      otpLength: 6,
    }),
  ],

  trustedOrigins: [
    envConfig.BETTER_AUTH_URL || 'http://localhost:5000',
    envConfig.FRONTEND_URL,
  ],

  advanced: {
    // disableCSRFCheck: true,
    useSecureCookies: envConfig.NODE_ENV === 'production',
    cookies: {
      state: {
        attributes: {
          sameSite: envConfig.NODE_ENV === 'production' ? 'none' : 'lax',
          secure: envConfig.NODE_ENV === 'production',
          httpOnly: true,
          path: '/',
        },
      },
      session_Token: {
        attributes: {
          sameSite: envConfig.NODE_ENV === 'production' ? 'none' : 'lax',
          secure: envConfig.NODE_ENV === 'production',
          httpOnly: true,
          path: '/',
        },
      },
    },
  },

  session: {
    expiresIn:
      ms(envConfig.BATTER_AUTH_SESSION_EXPIRE_IN as ms.StringValue) / 1000,
    updateAge:
      ms(envConfig.BATTER_AUTH_SESSION_TOKEN_UPDATA_AGE as ms.StringValue) /
      1000,
    cookieCache: {
      enabled: true,
      maxAge:
        ms(envConfig.BATTER_AUTH_SESSION_TOKEN_UPDATA_AGE as ms.StringValue) /
        1000,
    },
  },
});
