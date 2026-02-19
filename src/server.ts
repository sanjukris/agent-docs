import app from './app';
import config from './config';
import { logger } from './middleware/requestLogger';

const server = app.listen(config.PORT, () => {
  logger.info({ port: config.PORT }, 'Server started');
});

const shutdown = (signal: NodeJS.Signals) => {
  logger.info({ signal }, 'Shutting down');
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
