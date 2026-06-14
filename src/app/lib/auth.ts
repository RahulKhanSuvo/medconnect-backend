import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prisma } from './prisma';
import { envConfig } from '../../config/env';
import { Role, userStatus } from '../../generated/prisma/enums';
import { bearer } from 'better-auth/plugins';
export const auth = betterAuth({
  baseURL: envConfig.BETTER_AUTH_URL,
  secret: envConfig.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
  },
  // emailVerification: {
  //   autoSignInAfterVerification:true
  // },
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
    },
  },
  plugins: [bearer()],
});
