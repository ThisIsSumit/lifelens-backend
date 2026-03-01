const mongoose = require('mongoose');

const communityFollowSchema = new mongoose.Schema(
  {
    followerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    followingId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

communityFollowSchema.index({ followerId: 1, followingId: 1 }, { unique: true });

module.exports = mongoose.model('CommunityFollow', communityFollowSchema);
