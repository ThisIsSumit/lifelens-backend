const { Queue, Worker, QueueEvents } = require('bullmq');
const { redis } = require('../config/redis');
const logger = require('../config/logger');

let notificationQueue;
let notificationQueueEvents;

const getNotificationQueue = () => {
  if (!notificationQueue) {
    notificationQueue = new Queue('notification-queue', { connection: redis });
  }
  return notificationQueue;
};

const getNotificationQueueEvents = () => {
  if (!notificationQueueEvents) {
    notificationQueueEvents = new QueueEvents('notification-queue', { connection: redis });
  }
  return notificationQueueEvents;
};

const addNotificationJob = async (payload, options = {}) => {
  try {
    const queue = getNotificationQueue();
    await queue.add('push', payload, {
      attempts: options.attempts || 3,
      backoff: { type: 'exponential', delay: 3000 },
      removeOnComplete: true,
      removeOnFail: false,
    });
  } catch (error) {
    logger.warn({ error }, 'Failed to enqueue notification job');
  }
};

const registerNotificationWorker = (processor) => {
  getNotificationQueueEvents();
  const worker = new Worker('notification-queue', processor, { connection: redis });
  worker.on('completed', (job) => logger.info({ jobId: job.id }, 'Notification job completed'));
  worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, 'Notification job failed'));
  return worker;
};

module.exports = {
  get notificationQueue() {
    return notificationQueue;
  },
  get notificationQueueEvents() {
    return notificationQueueEvents;
  },
  registerNotificationWorker,
  addNotificationJob,
};
