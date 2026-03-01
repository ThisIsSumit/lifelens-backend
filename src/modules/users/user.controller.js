const { StatusCodes } = require('http-status-codes');
const User = require('./user.model');
const MedicalProfile = require('./medicalProfile.model');
const { ok } = require('../../utils/apiResponse');
const { toPoint } = require('../../utils/geo');
const { uploadBufferToCloudinary } = require('../../utils/upload');

const getMe = async (req, res) => {
  return res.json(ok({ user: req.user }));
};

const updateMe = async (req, res) => {
  const update = { ...req.validated.body };
  if (update.location) {
    update.location = toPoint(update.location.lng, update.location.lat);
  }
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
  return res.json(ok({ user }, 'Profile updated'));
};

const uploadAvatar = async (req, res) => {
  if (!req.file) return res.status(StatusCodes.BAD_REQUEST).json(ok(null, 'No file uploaded'));
  const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'lifelens/avatars');
  const avatarUrl = uploadResult.secure_url;
  const user = await User.findByIdAndUpdate(req.user._id, { avatarUrl }, { new: true });
  return res.json(ok({ user }, 'Avatar updated'));
};

const getPublicUser = async (req, res) => {
  const user = await User.findById(req.params.id).select('fullName avatarUrl role isVerified createdAt');
  return res.json(ok({ user }));
};

const getMedicalProfile = async (req, res) => {
  const profile = await MedicalProfile.findOne({ userId: req.user._id });
  return res.json(ok({ profile }));
};

const upsertMedicalProfile = async (req, res) => {
  const profile = await MedicalProfile.findOneAndUpdate(
    { userId: req.user._id },
    { ...req.validated.body, userId: req.user._id },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  return res.json(ok({ profile }, 'Medical profile saved'));
};

const deleteMe = async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { deletedAt: new Date(), isActive: false, fcmTokens: [] });
  await MedicalProfile.deleteOne({ userId: req.user._id });
  return res.json(ok(null, 'Account deleted'));
};

module.exports = {
  getMe,
  updateMe,
  uploadAvatar,
  getPublicUser,
  getMedicalProfile,
  upsertMedicalProfile,
  deleteMe,
};
