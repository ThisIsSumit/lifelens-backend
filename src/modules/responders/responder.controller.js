const { randomBytes } = require('node:crypto');
const ResponderProfile = require('./responderProfile.model');
const User = require('../users/user.model');
const { ok } = require('../../utils/apiResponse');
const { uploadBufferToCloudinary } = require('../../utils/upload');

const generateReferralCode = () => `R${randomBytes(4).toString('hex').toUpperCase()}`;

const ensureResponderProfile = async (userId) => {
  let profile = await ResponderProfile.findOne({ userId });
  if (!profile) {
    profile = await ResponderProfile.create({ userId, referralCode: generateReferralCode() });
  }
  return profile;
};

const applyResponder = async (req, res) => {
  req.user.role = 'responder';
  await req.user.save();
  const profile = await ensureResponderProfile(req.user._id);
  return res.json(ok({ profile }, 'Responder application submitted'));
};

const addCertification = async (req, res) => {
  const profile = await ensureResponderProfile(req.user._id);
  const uploadResult = req.file
    ? await uploadBufferToCloudinary(req.file.buffer, 'lifelens/responders/certifications', 'auto')
    : { secure_url: req.body.url };
  profile.certifications.push({
    type: req.body.type || 'general',
    url: uploadResult.secure_url,
    verified: false,
    expiryDate: req.body.expiryDate,
  });
  await profile.save();
  return res.json(ok({ profile }, 'Certification added'));
};

const addIdentityDoc = async (req, res) => {
  const profile = await ensureResponderProfile(req.user._id);
  const uploadResult = req.file
    ? await uploadBufferToCloudinary(req.file.buffer, 'lifelens/responders/identity', 'auto')
    : { secure_url: req.body.url };
  profile.identityDocs.push({ type: req.body.type || 'id', url: uploadResult.secure_url, verified: false });
  await profile.save();
  return res.json(ok({ profile }, 'Identity document added'));
};

const acceptEthics = async (req, res) => {
  const profile = await ensureResponderProfile(req.user._id);
  profile.ethicsAccepted = true;
  await profile.save();
  return res.json(ok({ profile }, 'Ethics agreement accepted'));
};

const myResponderStatus = async (req, res) => {
  const profile = await ensureResponderProfile(req.user._id);
  return res.json(ok({ profile }));
};

const nearbyResponders = async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const radiusKm = Number(req.query.radiusKm || 5);
  const responders = await User.find({
    role: 'responder',
    isActive: true,
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radiusKm * 1000,
      },
    },
  }).select('fullName avatarUrl location');

  return res.json(ok({ responders }));
};

const updateAvailability = async (req, res) => {
  const profile = await ensureResponderProfile(req.user._id);
  profile.currentAvailability = req.body.availability;
  await profile.save();
  return res.json(ok({ profile }, 'Availability updated'));
};

module.exports = {
  applyResponder,
  addCertification,
  addIdentityDoc,
  acceptEthics,
  myResponderStatus,
  nearbyResponders,
  updateAvailability,
};
