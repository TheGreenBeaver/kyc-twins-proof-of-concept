import { unknownToLoggable } from './utils/formatting';

// Imports are done lazy to minimize the amount of unnecessary initializations in case there is a problem with dynamic
// env configuration or with app bootstrapping
async function initApp() {
  const { bootstrap } = await import('./bootstrap/bootstrap');
  await bootstrap();

  const { logger } = await import('./libs/logger');

  process.on('uncaughtException', function (error) {
    logger.error('Uncaught exception at top level', { error });
  });

  process.on('unhandledRejection', (error) => {
    logger.error('Uncaught promise rejection at top level', { error });
  });

  const { default: express } = await import('express');
  const { default: helmet } = await import('helmet');
  const { default: cors } = await import('cors');
  const app = express();

  const { requestTrackingMiddleware } = await import('./libs/restApi/middleware/requestTracking');
  const { appConfig } = await import('./appConfig/appConfig');

  app.use(requestTrackingMiddleware);
  app.use(helmet());
  app.use(cors({
    origin: appConfig.get('FE_ORIGINS'),
  }));

  const { mainApiRouter } = await import('./restApi/mainApiRouter');
  app.use('/api', mainApiRouter);

  app.get('/healthz', (_, res) => {
    res.sendStatus(200);
  });
  app.get('/readyz', (_, res) => {
    res.sendStatus(200);
  });

  const { errorHandlingMiddleware } = await import('./libs/restApi/middleware/errors');

  app.use(errorHandlingMiddleware);

  const port = appConfig.get('PORT');
  app.listen(port, () => logger.info(`Server running on port ${port}`));
}

initApp()
  .catch((bootstrapError) => {
    console.error('Failed to bootstrap the application', unknownToLoggable(bootstrapError));
    process.exit(1);
  });
