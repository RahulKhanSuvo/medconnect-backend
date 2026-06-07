import app from './app';
import { envConfig } from './config/env.js';

app.listen(envConfig.PORT, () => {
  console.log(`Server is running on port ${envConfig.PORT}`);
});
