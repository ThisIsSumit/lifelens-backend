const http = require('node:http');
const app = require('./app');
const env = require('./config/env');
const logger = require('./config/logger');
const { connectDb } = require('./config/db');
const { redis } = require('./config/redis');
const { initFirebase } = require('./config/firebase');
const { initSocket } = require('./realtime/socket');
const { startNotificationWorker } = require('./jobs/notification.worker');

let server;

const start = async () => {
  await connectDb();
  if (env.nodeEnv !== 'test') {
    try {
      await redis.ping();
      startNotificationWorker();
    } catch (err) {
      logger.warn({ err: err.message }, 'Redis connection failed - queue features unavailable');
    }
  }
  initFirebase();

  server = http.createServer(app);
  initSocket(server);

  server.listen(env.port, () => {
    logger.info(`LifeLens backend running on port ${env.port}`);
  });
};

const shutdown = async () => {
  logger.info('Graceful shutdown started');
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  try {
    await redis.quit();
  } catch (err) {
    logger.warn({ err: err.message }, 'Redis shutdown error');
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

(async () => {
  try {
    await start();
  } catch (err) {
    logger.error({ err }, 'Failed to start application');
    process.exit(1);
  }
})();
