const Notification = require('./notification.model');
const DeviceToken = require('./deviceToken.model');
const { ok } = require('../../utils/apiResponse');

const listNotifications = async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(100);
  return res.json(ok({ notifications }));
};

const registerToken = async (req, res) => {
  const { token, platform } = req.body;
  const deviceToken = await DeviceToken.findOneAndUpdate(
    { userId: req.user._id, token },
    { platform, active: true },
    { upsert: true, new: true },
  );
  return res.json(ok({ deviceToken }, 'Token registered'));
};

const unregisterToken = async (req, res) => {
  const { token } = req.body;
  await DeviceToken.findOneAndUpdate({ userId: req.user._id, token }, { active: false });
  return res.json(ok(null, 'Token unregistered'));
};

const markRead = async (req, res) => {
  await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, { isRead: true });
  return res.json(ok(null, 'Notification marked read'));
};

const markReadAll = async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
  return res.json(ok(null, 'All notifications marked read'));
};

module.exports = { listNotifications, registerToken, unregisterToken, markRead, markReadAll };
