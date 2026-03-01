const { registerNotificationWorker } = require('./queue');
const { sendPushWithFallback } = require('../modules/notifications/notification.service');

const startNotificationWorker = () =>
  registerNotificationWorker(async (job) => {
    await sendPushWithFallback(job.data);
  });

module.exports = { startNotificationWorker };
