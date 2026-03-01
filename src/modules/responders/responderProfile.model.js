const mongoose = require('mongoose');

const docSchema = new mongoose.Schema(
  {
    type: { type: String, required: true },
    url: { type: String, required: true },
    verified: { type: Boolean, default: false },
    expiryDate: { type: Date },
  },
  { _id: false },
);

const responderProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    certifications: { type: [docSchema], default: [] },
    identityDocs: { type: [docSchema], default: [] },
    ethicsAccepted: { type: Boolean, default: false },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    completedCases: { type: Number, default: 0 },
    currentAvailability: {
      type: String,
      enum: ['online', 'offline', 'busy'],
      default: 'offline',
      index: true,
    },
    earningsTotal: { type: Number, default: 0 },
    referralCode: { type: String, unique: true, sparse: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model('ResponderProfile', responderProfileSchema);
