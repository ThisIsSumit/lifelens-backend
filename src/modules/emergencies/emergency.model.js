const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['created', 'broadcasted', 'accepted', 'enroute', 'arrived', 'in_progress', 'completed', 'cancelled'],
      required: true,
    },
    byUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    at: { type: Date, default: Date.now },
    note: { type: String },
  },
  { _id: false },
);

const treatmentLogSchema = new mongoose.Schema(
  {
    byUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    notes: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const emergencySchema = new mongoose.Schema(
  {
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedResponderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    type: {
      type: String,
      enum: ['cardiac', 'trauma', 'breathing', 'burn', 'stroke', 'other'],
      required: true,
    },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
    status: {
      type: String,
      enum: ['created', 'broadcasted', 'accepted', 'enroute', 'arrived', 'in_progress', 'completed', 'cancelled'],
      default: 'created',
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: { type: [Number], required: true },
    },
    address: { type: String },
    notes: { type: String },
    media: {
      type: [
        {
          type: { type: String },
          url: { type: String },
        },
      ],
      default: [],
    },
    etaMinutes: { type: Number },
    timeline: { type: [timelineSchema], default: [] },
    trackingLocations: {
      type: [
        {
          location: {
            type: { type: String, enum: ['Point'], default: 'Point' },
            coordinates: { type: [Number], required: true },
          },
          byUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
          at: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    treatmentLogs: { type: [treatmentLogSchema], default: [] },
    rating: {
      score: { type: Number, min: 1, max: 5 },
      note: { type: String },
      byUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    startedAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true },
);

emergencySchema.index({ location: '2dsphere' });
emergencySchema.index({ status: 1 });
emergencySchema.index({ createdBy: 1 });
emergencySchema.index({ assignedResponderId: 1 });

module.exports = mongoose.model('Emergency', emergencySchema);
