import app from './app';
import { seedSuperAdmin } from './app/utils/seed';
import { envConfig } from './config/env';

const bootstrap = async () => {
  try {
    seedSuperAdmin();
    app.listen(envConfig.PORT, () => {
      console.log(`Server is running on port ${envConfig.PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
};

bootstrap();
