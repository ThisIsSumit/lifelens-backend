const DeviceToken = require('./deviceToken.model');
const Notification = require('./notification.model');
const { getFirebaseMessaging } = require('../../config/firebase');
const { getIo } = require('../../realtime/socket');

const createInAppNotification = async ({ userId, type, title, body, data }) => {
  const notification = await Notification.create({ userId, type, title, body, data, sentAt: new Date() });
  const io = getIo();
  if (io) {
    io.to(`user:${userId.toString()}`).emit('notification:new', notification);
  }
  return notification;
};

const sendPushWithFallback = async ({ userId, type, title, body, data = {} }) => {
  await createInAppNotification({ userId, type, title, body, data });

  const tokens = await DeviceToken.find({ userId, active: true }).select('token');
  if (!tokens.length) return;

  const messaging = getFirebaseMessaging();
  if (!messaging) return;

  try {
    await messaging.sendEachForMulticast({
      tokens: tokens.map((t) => t.token),
      notification: { title, body },
      data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
    });
  } catch (_error) {
    return;
  }
};

module.exports = { sendPushWithFallback, createInAppNotification };
