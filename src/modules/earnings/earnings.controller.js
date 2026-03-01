const EarningsLedger = require('./earningsLedger.model');
const ResponderProfile = require('../responders/responderProfile.model');
const { ok } = require('../../utils/apiResponse');

const getSummary = async (req, res) => {
  const [summary] = await EarningsLedger.aggregate([
    { $match: { responderId: req.user._id } },
    {
      $group: {
        _id: '$responderId',
        totalPoints: { $sum: '$points' },
        totalAmount: { $sum: '$amount' },
        totalCases: { $sum: { $cond: [{ $eq: ['$type', 'case_completion'] }, 1, 0] } },
      },
    },
  ]);

  const profile = await ResponderProfile.findOne({ userId: req.user._id });
  return res.json(ok({ summary: summary || { totalPoints: 0, totalAmount: 0, totalCases: 0 }, profile }));
};

const getLedger = async (req, res) => {
  const ledger = await EarningsLedger.find({ responderId: req.user._id }).sort({ createdAt: -1 }).limit(200);
  return res.json(ok({ ledger }));
};

const getRewards = async (req, res) => {
  const [summary] = await EarningsLedger.aggregate([
    { $match: { responderId: req.user._id } },
    { $group: { _id: null, points: { $sum: '$points' }, amount: { $sum: '$amount' } } },
  ]);
  return res.json(ok({ rewards: summary || { points: 0, amount: 0 } }));
};

module.exports = { getSummary, getLedger, getRewards };
