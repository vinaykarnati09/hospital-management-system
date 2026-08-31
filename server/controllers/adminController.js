const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Admin: dashboard stats
// @route   GET /api/admin/stats
const getStats = asyncHandler(async (req, res) => {
  const [doctors, patients, appointments, pending, confirmed, completed, cancelled] = await Promise.all([
    Doctor.countDocuments(),
    Patient.countDocuments(),
    Appointment.countDocuments(),
    Appointment.countDocuments({ status: 'pending' }),
    Appointment.countDocuments({ status: 'confirmed' }),
    Appointment.countDocuments({ status: 'completed' }),
    Appointment.countDocuments({ status: 'cancelled' }),
  ]);

  const recentAppointments = await Appointment.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
    .populate({ path: 'patient', populate: { path: 'user', select: 'name' } });

  res.json({
    counts: { doctors, patients, appointments, pending, confirmed, completed, cancelled },
    recentAppointments,
  });
});

// @desc    Admin: create a new doctor (creates User + Doctor profile)
// @route   POST /api/admin/doctors
const createDoctor = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    phone,
    specialization,
    qualification,
    experienceYears,
    department,
    consultationFee,
    bio,
    availableDays,
    availableFrom,
    availableTo,
  } = req.body;

  if (!name || !email || !password || !specialization) {
    return res.status(400).json({ message: 'name, email, password and specialization are required' });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return res.status(409).json({ message: 'An account with this email already exists' });

  const user = await User.create({ name, email, password, phone, role: 'doctor' });
  const doctor = await Doctor.create({
    user: user._id,
    specialization,
    qualification,
    experienceYears,
    department,
    consultationFee,
    bio,
    availableDays,
    availableFrom,
    availableTo,
  });

  const populated = await doctor.populate('user', 'name email phone');
  res.status(201).json(populated);
});

// @desc    Admin: list all doctors (including inactive)
// @route   GET /api/admin/doctors
const listAllDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find().populate('user', 'name email phone isActive').sort({ createdAt: -1 });
  res.json(doctors);
});

// @desc    Admin: update a doctor profile
// @route   PUT /api/admin/doctors/:id
const updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

  const fields = [
    'specialization',
    'qualification',
    'experienceYears',
    'department',
    'consultationFee',
    'bio',
    'availableDays',
    'availableFrom',
    'availableTo',
    'isActive',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) doctor[f] = req.body[f];
  });
  await doctor.save();
  res.json(doctor);
});

// @desc    Admin: delete (deactivate) a doctor
// @route   DELETE /api/admin/doctors/:id
const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

  await User.findByIdAndUpdate(doctor.user, { isActive: false });
  doctor.isActive = false;
  await doctor.save();

  res.json({ message: 'Doctor deactivated successfully' });
});

// @desc    Admin: list all patients
// @route   GET /api/admin/patients
const listAllPatients = asyncHandler(async (req, res) => {
  const patients = await Patient.find().populate('user', 'name email phone isActive').sort({ createdAt: -1 });
  res.json(patients);
});

// @desc    Admin: list all appointments (with filters)
// @route   GET /api/admin/appointments
const listAllAppointments = asyncHandler(async (req, res) => {
  const { status, doctorId, patientId } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (doctorId) filter.doctor = doctorId;
  if (patientId) filter.patient = patientId;

  const appointments = await Appointment.find(filter)
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
    .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
    .sort({ date: -1 });

  res.json(appointments);
});

module.exports = {
  getStats,
  createDoctor,
  listAllDoctors,
  updateDoctor,
  deleteDoctor,
  listAllPatients,
  listAllAppointments,
};
