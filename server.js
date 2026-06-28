const app = require('./src/app');
const config = require('./src/config');
const { connectDB, disconnectDB } = require('./src/config/db');
const logger = require('./src/utils/logger');

let server;

const start = async () => {
  await connectDB();

  server = app.listen(config.port, () => {
    logger.info(`Dental clinic API running in ${config.env} mode on port ${config.port}`);
  });
};

const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      logger.info('HTTP server closed and DB disconnected.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Safety nets: log and exit cleanly rather than leaving the process in a
// corrupted state on truly unexpected errors.
process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled Rejection: ${reason instanceof Error ? reason.stack : reason}`);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.stack}`);
  process.exit(1);
});

start();
