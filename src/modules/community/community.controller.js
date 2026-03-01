const CommunityFollow = require('./communityFollow.model');
const ResponderProfile = require('../responders/responderProfile.model');
const User = require('../users/user.model');
const { ok } = require('../../utils/apiResponse');

const getFeed = async (_req, res) => {
  const latestResponders = await User.find({ role: 'responder' }).sort({ updatedAt: -1 }).limit(20).select('fullName avatarUrl isVerified');
  return res.json(ok({ feed: latestResponders }));
};

const topResponders = async (_req, res) => {
  const responders = await ResponderProfile.find({ verificationStatus: 'approved' })
    .sort({ ratingAvg: -1, completedCases: -1 })
    .limit(20)
    .populate('userId', 'fullName avatarUrl');
  return res.json(ok({ responders }));
};

const follow = async (req, res) => {
  await CommunityFollow.findOneAndUpdate(
    { followerId: req.user._id, followingId: req.params.userId },
    { followerId: req.user._id, followingId: req.params.userId },
    { upsert: true },
  );
  return res.json(ok(null, 'Followed'));
};

const unfollow = async (req, res) => {
  await CommunityFollow.deleteOne({ followerId: req.user._id, followingId: req.params.userId });
  return res.json(ok(null, 'Unfollowed'));
};

const followers = async (req, res) => {
  const followersList = await CommunityFollow.find({ followingId: req.params.userId }).populate('followerId', 'fullName avatarUrl');
  return res.json(ok({ followers: followersList }));
};

const following = async (req, res) => {
  const followingList = await CommunityFollow.find({ followerId: req.params.userId }).populate('followingId', 'fullName avatarUrl');
  return res.json(ok({ following: followingList }));
};

module.exports = { getFeed, topResponders, follow, unfollow, followers, following };
