const { StatusCodes } = require('http-status-codes');
const Emergency = require('./emergency.model');
const User = require('../users/user.model');
const ResponderProfile = require('../responders/responderProfile.model');
const EarningsLedger = require('../earnings/earningsLedger.model');
const { ok } = require('../../utils/apiResponse');
const { addNotificationJob } = require('../../jobs/queue');
const { getIo } = require('../../realtime/socket');
const { toPoint } = require('../../utils/geo');

const statusTransition = {
  accepted: ['enroute', 'cancelled'],
  enroute: ['arrived', 'cancelled'],
  arrived: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  created: ['broadcasted', 'cancelled'],
  broadcasted: ['accepted', 'cancelled'],
};

const pushEmergencyEvent = (event, payload) => {
  const io = getIo();
  if (io) {
    io.to(`emergency:${payload._id || payload.emergencyId}`).emit(event, payload);
  }
};

const createEmergency = async (req, res) => {
  const { type, severity, lat, lng, address, notes } = req.body;
  const emergency = await Emergency.create({
    createdBy: req.user._id,
    type,
    severity,
    location: toPoint(lng, lat),
    address,
    notes,
    status: 'created',
    timeline: [{ status: 'created', byUserId: req.user._id, note: 'Emergency created' }],
  });

  pushEmergencyEvent('emergency:new', emergency);
  return res.status(StatusCodes.CREATED).json(ok({ emergency }, 'Emergency created'));
};

const getEmergency = async (req, res) => {
  const emergency = await Emergency.findById(req.params.id).populate('createdBy assignedResponderId', 'fullName role avatarUrl');
  return res.json(ok({ emergency }));
};

const getMyEmergencies = async (req, res) => {
  const query = req.user.role === 'user' ? { createdBy: req.user._id } : { assignedResponderId: req.user._id };
  if (req.query.status) query.status = req.query.status;
  const emergencies = await Emergency.find(query).sort({ createdAt: -1 }).limit(100);
  return res.json(ok({ emergencies }));
};

const broadcastEmergency = async (req, res) => {
  const emergency = await Emergency.findById(req.params.id);
  emergency.status = 'broadcasted';
  emergency.timeline.push({ status: 'broadcasted', byUserId: req.user._id, note: 'Emergency broadcasted' });
  await emergency.save();

  const [lng, lat] = emergency.location.coordinates;
  const nearby = await User.find({
    role: 'responder',
    isActive: true,
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: 10000,
      },
    },
  });

  await Promise.all(
    nearby.map((responder) =>
      addNotificationJob({
        userId: responder._id,
        type: 'emergency_broadcast',
        title: 'New nearby emergency',
        body: `Emergency ${emergency.type} requires assistance`,
        data: { emergencyId: emergency._id.toString() },
      }),
    ),
  );

  pushEmergencyEvent('emergency:new', emergency);
  return res.json(ok({ emergency, notifiedResponders: nearby.length }, 'Emergency broadcasted'));
};

const acceptEmergency = async (req, res) => {
  const emergency = await Emergency.findById(req.params.id);
  emergency.assignedResponderId = req.user._id;
  emergency.status = 'accepted';
  emergency.startedAt = new Date();
  emergency.timeline.push({ status: 'accepted', byUserId: req.user._id, note: 'Emergency accepted' });
  await emergency.save();

  await ResponderProfile.findOneAndUpdate({ userId: req.user._id }, { currentAvailability: 'busy' });

  await addNotificationJob({
    userId: emergency.createdBy,
    type: 'emergency_accepted',
    title: 'Responder assigned',
    body: 'A responder accepted your emergency',
    data: { emergencyId: emergency._id.toString(), responderId: req.user._id.toString() },
  });

  pushEmergencyEvent('emergency:assigned', emergency);
  return res.json(ok({ emergency }, 'Emergency accepted'));
};

const rejectEmergency = async (_req, res) => {
  return res.json(ok(null, 'Emergency rejected'));
};

const updateEmergencyStatus = async (req, res) => {
  const { status, note } = req.body;
  const emergency = await Emergency.findById(req.params.id);

  const allowed = statusTransition[emergency.status] || [];
  if (!allowed.includes(status)) {
    return res.status(StatusCodes.BAD_REQUEST).json(ok(null, `Invalid status transition from ${emergency.status}`));
  }

  emergency.status = status;
  emergency.timeline.push({ status, byUserId: req.user._id, note });
  if (status === 'completed') emergency.completedAt = new Date();
  await emergency.save();

  await addNotificationJob({
    userId: emergency.createdBy,
    type: 'emergency_status',
    title: 'Emergency status updated',
    body: `Emergency status is now ${status}`,
    data: { emergencyId: emergency._id.toString(), status },
  });

  if (status === 'completed' && emergency.assignedResponderId) {
    const points = 100;
    await EarningsLedger.create({
      responderId: emergency.assignedResponderId,
      emergencyId: emergency._id,
      points,
      amount: 25,
      type: 'case_completion',
      status: 'approved',
    });

    await ResponderProfile.findOneAndUpdate(
      { userId: emergency.assignedResponderId },
      {
        $inc: { completedCases: 1, earningsTotal: 25 },
        currentAvailability: 'online',
      },
    );
  }

  pushEmergencyEvent('emergency:status', emergency);
  return res.json(ok({ emergency }, 'Status updated'));
};

const updateEmergencyLocation = async (req, res) => {
  const emergency = await Emergency.findById(req.params.id);
  emergency.trackingLocations.push({ location: toPoint(req.body.lng, req.body.lat), byUserId: req.user._id });
  emergency.etaMinutes = req.body.etaMinutes;
  await emergency.save();

  pushEmergencyEvent('emergency:location', {
    emergencyId: emergency._id,
    location: toPoint(req.body.lng, req.body.lat),
    etaMinutes: emergency.etaMinutes,
  });

  return res.json(ok({ emergency }, 'Location updated'));
};

const rateEmergency = async (req, res) => {
  const emergency = await Emergency.findById(req.params.id);
  emergency.rating = { score: req.body.score, note: req.body.note, byUserId: req.user._id };
  await emergency.save();

  if (emergency.assignedResponderId) {
    const profile = await ResponderProfile.findOne({ userId: emergency.assignedResponderId });
    if (profile) {
      const total = profile.ratingAvg * profile.ratingCount + req.body.score;
      profile.ratingCount += 1;
      profile.ratingAvg = total / profile.ratingCount;
      await profile.save();
    }
  }

  return res.json(ok({ emergency }, 'Rating saved'));
};

const addTreatmentLog = async (req, res) => {
  const emergency = await Emergency.findById(req.params.id);
  emergency.treatmentLogs.push({ byUserId: req.user._id, notes: req.body.notes });
  await emergency.save();
  return res.json(ok({ emergency }, 'Treatment log saved'));
};

module.exports = {
  createEmergency,
  getEmergency,
  getMyEmergencies,
  broadcastEmergency,
  acceptEmergency,
  rejectEmergency,
  updateEmergencyStatus,
  updateEmergencyLocation,
  rateEmergency,
  addTreatmentLog,
};
