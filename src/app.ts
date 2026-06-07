import cookieParser from 'cookie-parser';
import express, { Application, Request, Response } from 'express';
import morgan from 'morgan';
import { envConfig } from './config/env.js';

const app: Application = express();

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
      NODE_ENV: envConfig.NODE_ENV,
      PORT: envConfig.PORT,
    }),
  });
});

export default app;
