const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialization: { type: String, required: true, trim: true },
    qualification: { type: String, trim: true },
    experienceYears: { type: Number, default: 0, min: 0 },
    department: { type: String, trim: true },
    consultationFee: { type: Number, default: 0, min: 0 },
    bio: { type: String, trim: true, default: '' },
    availableDays: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    },
    availableFrom: { type: String, default: '09:00' },
    availableTo: { type: String, default: '17:00' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
