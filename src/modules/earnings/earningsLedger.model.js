const mongoose = require('mongoose');

const earningsLedgerSchema = new mongoose.Schema(
  {
    responderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    emergencyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Emergency', index: true },
    points: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
    type: {
      type: String,
      enum: ['case_completion', 'fast_response', 'referral_bonus', 'manual_adjustment'],
      required: true,
    },
    status: { type: String, enum: ['pending', 'approved', 'paid'], default: 'pending', index: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model('EarningsLedger', earningsLedgerSchema);
