import cookieParser from 'cookie-parser';
import express, { Application, Request, Response } from 'express';
import morgan from 'morgan';
import { envConfig } from './config/env.js';
import { auth } from './app/lib/auth.js';
import { toNodeHandler } from 'better-auth/node';
import { appRouter } from './app/routes/index.js';
import { notFoundHandler } from './app/middleware/notFoundHandler.js';
import cors from 'cors';
import globalErrorHandler from './app/middleware/globalErrorHandler.js';
import path from 'node:path';
import helmet from 'helmet';
const app: Application = express();
app.set('view engine', 'ejs');
app.set('views', path.resolve(process.cwd(), `src/app/templates`));
app.use(
  cors({
    origin: [envConfig.FRONTEND_URL, envConfig.BETTER_AUTH_URL],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(
  helmet({
    contentSecurityPolicy: false,
  }),
);
app.use('/api/auth', toNodeHandler(auth));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (envConfig.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Server is running',
    ...(envConfig.NODE_ENV === 'development' && {
      environment: envConfig.NODE_ENV,
    }),
  });
});
app.use('/api/v1', appRouter);
app.use(globalErrorHandler);
app.use(notFoundHandler);
export default app;
