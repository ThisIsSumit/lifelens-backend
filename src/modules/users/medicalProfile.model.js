const mongoose = require('mongoose');

const emergencyContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    relation: { type: String, required: true },
    phone: { type: String, required: true },
  },
  { _id: false },
);

const medicalProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    bloodGroup: { type: String },
    allergies: { type: [String], default: [] },
    medications: { type: [String], default: [] },
    conditions: { type: [String], default: [] },
    emergencyContacts: { type: [emergencyContactSchema], default: [] },
    insuranceInfo: { type: String },
    notes: { type: String },
  },
  { timestamps: true },
);

module.exports = mongoose.model('MedicalProfile', medicalProfileSchema);
