const User = require('../users/user.model');
const ResponderProfile = require('../responders/responderProfile.model');
const Emergency = require('../emergencies/emergency.model');
const { ok } = require('../../utils/apiResponse');
const { addNotificationJob } = require('../../jobs/queue');

const pendingResponders = async (_req, res) => {
  const responders = await ResponderProfile.find({ verificationStatus: 'pending' }).populate('userId', 'fullName email phone');
  return res.json(ok({ responders }));
};

const approveResponder = async (req, res) => {
  const responder = await ResponderProfile.findOneAndUpdate(
    { userId: req.params.id },
    { verificationStatus: 'approved' },
    { new: true },
  );
  await addNotificationJob({
    userId: req.params.id,
    type: 'responder_verification',
    title: 'Responder approved',
    body: 'Your responder profile has been approved',
    data: {},
  });
  return res.json(ok({ responder }, 'Responder approved'));
};

const rejectResponder = async (req, res) => {
  const responder = await ResponderProfile.findOneAndUpdate(
    { userId: req.params.id },
    { verificationStatus: 'rejected' },
    { new: true },
  );
  await addNotificationJob({
    userId: req.params.id,
    type: 'responder_verification',
    title: 'Responder rejected',
    body: req.body.reason || 'Your responder profile was rejected',
    data: {},
  });
  return res.json(ok({ responder }, 'Responder rejected'));
};

const adminMetrics = async (_req, res) => {
  const [users, responders, emergencies] = await Promise.all([
    User.countDocuments({ isActive: true }),
    ResponderProfile.countDocuments({ verificationStatus: 'approved' }),
    Emergency.countDocuments(),
  ]);
  return res.json(ok({ users, responders, emergencies }));
};

const adminEmergencies = async (_req, res) => {
  const emergencies = await Emergency.find().sort({ createdAt: -1 }).limit(200);
  return res.json(ok({ emergencies }));
};

module.exports = { pendingResponders, approveResponder, rejectResponder, adminMetrics, adminEmergencies };
