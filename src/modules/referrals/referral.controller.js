const Referral = require('./referral.model');
const ResponderProfile = require('../responders/responderProfile.model');
const EarningsLedger = require('../earnings/earningsLedger.model');
const { ok } = require('../../utils/apiResponse');

const applyCode = async (req, res) => {
  const profile = await ResponderProfile.findOne({ referralCode: req.body.code });
  if (!profile) return res.json(ok(null, 'Invalid referral code'));

  const referral = await Referral.findOneAndUpdate(
    { code: req.body.code, referredUserId: req.user._id },
    {
      code: req.body.code,
      referrerResponderId: profile.userId,
      referredUserId: req.user._id,
      status: 'joined',
      rewardPoints: 20,
    },
    { upsert: true, new: true },
  );

  return res.json(ok({ referral }, 'Referral code applied'));
};

const myReferrals = async (req, res) => {
  const referrals = await Referral.find({ $or: [{ referrerResponderId: req.user._id }, { referredUserId: req.user._id }] })
    .sort({ createdAt: -1 })
    .limit(200);
  return res.json(ok({ referrals }));
};

const inviteReferral = async (req, res) => {
  const profile = await ResponderProfile.findOne({ userId: req.user._id });
  return res.json(ok({ referralCode: profile?.referralCode || null }));
};

const awardReferral = async (referralId) => {
  const referral = await Referral.findById(referralId);
  if (!referral || referral.status === 'rewarded') return null;

  referral.status = 'rewarded';
  await referral.save();

  await EarningsLedger.create({
    responderId: referral.referrerResponderId,
    points: referral.rewardPoints,
    amount: referral.rewardPoints * 0.1,
    type: 'referral_bonus',
    status: 'approved',
  });

  return referral;
};

module.exports = { applyCode, myReferrals, inviteReferral, awardReferral };
