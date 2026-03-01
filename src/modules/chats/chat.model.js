const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    participantsKey: { type: String, required: true },
    relatedEmergencyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Emergency', default: null },
    lastMessageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
    lastMessageAt: { type: Date },
    unreadCountMap: { type: Map, of: Number, default: {} },
  },
  { timestamps: true },
);

chatSchema.index({ participantsKey: 1, relatedEmergencyId: 1 }, { unique: true });

module.exports = mongoose.model('Chat', chatSchema);
