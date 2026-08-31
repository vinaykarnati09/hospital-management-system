const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Patient: get own profile
// @route   GET /api/patients/me
const getMyProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id }).populate('user', 'name email phone');
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });
  res.json(patient);
});

// @desc    Patient: update own profile
// @route   PUT /api/patients/me
const updateMyProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

  const fields = ['dateOfBirth', 'gender', 'bloodGroup', 'address', 'emergencyContact', 'medicalHistory'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) patient[f] = req.body[f];
  });
  await patient.save();
  res.json(patient);
});

// @desc    Patient: get own appointments
// @route   GET /api/patients/me/appointments
const getMyAppointments = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

  const { status } = req.query;
  const filter = { patient: patient._id };
  if (status) filter.status = status;

  const appointments = await Appointment.find(filter)
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email phone' } })
    .sort({ date: -1, timeSlot: 1 });

  res.json(appointments);
});

// @desc    Patient: get own prescriptions
// @route   GET /api/patients/me/prescriptions
const getMyPrescriptions = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

  const prescriptions = await Prescription.find({ patient: patient._id })
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
    .populate('appointment')
    .sort({ createdAt: -1 });

  res.json(prescriptions);
});

module.exports = { getMyProfile, updateMyProfile, getMyAppointments, getMyPrescriptions };
