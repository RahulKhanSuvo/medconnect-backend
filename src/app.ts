import cookieParser from 'cookie-parser';
import express, { Application, Request, Response } from 'express';
import morgan from 'morgan';
import { envConfig } from './config/env.js';
import { auth } from './app/lib/auth.js';
import { toNodeHandler } from 'better-auth/node';
const app: Application = express();
app.all('/api/auth/*', toNodeHandler(auth));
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

export default app;
