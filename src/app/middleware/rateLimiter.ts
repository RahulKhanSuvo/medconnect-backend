import { rateLimit } from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { createClient } from 'redis';
import { envConfig } from '../../config/env';

const redisStore = envConfig.REDIS_URL
  ? await (async () => {
      const client = createClient({ url: envConfig.REDIS_URL });
      try {
        await client.connect();
        return new RedisStore({
          sendCommand: (...args: string[]) => client.sendCommand(args),
        });
      } catch (error) {
        console.error(
          'Failed to connect to Redis for auth rate limiting, falling back to in-memory store.',
          error,
        );
        return undefined;
      }
    })()
  : undefined;

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 auth requests per 15 minutes
  standardHeaders: 'draft-7', // return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: {
    status: 429,
    message:
      'Too many login or registration attempts from this IP, please try again after 15 minutes.',
  },
  store: redisStore,
});
