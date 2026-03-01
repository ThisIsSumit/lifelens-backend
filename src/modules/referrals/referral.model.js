const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, index: true },
    referrerResponderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    referredUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: {
      type: String,
      enum: ['invited', 'joined', 'verified', 'rewarded'],
      default: 'invited',
      index: true,
    },
    rewardPoints: { type: Number, default: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Referral', referralSchema);
