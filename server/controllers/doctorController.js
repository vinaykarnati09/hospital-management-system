const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Public: list all active doctors (for patients browsing/booking)
// @route   GET /api/doctors
const listDoctors = asyncHandler(async (req, res) => {
  const { specialization, search } = req.query;
  const filter = { isActive: true };
  if (specialization) filter.specialization = new RegExp(specialization, 'i');

  let doctors = await Doctor.find(filter).populate('user', 'name email phone avatarColor');

  if (search) {
    const re = new RegExp(search, 'i');
    doctors = doctors.filter(
      (d) => re.test(d.user?.name || '') || re.test(d.specialization) || re.test(d.department || '')
    );
  }

  res.json(doctors);
});

// @desc    Get single doctor by id
// @route   GET /api/doctors/:id
const getDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate('user', 'name email phone avatarColor');
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
  res.json(doctor);
});

// @desc    Doctor: update own profile
// @route   PUT /api/doctors/me
const updateMyProfile = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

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
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) doctor[f] = req.body[f];
  });
  await doctor.save();
  res.json(doctor);
});

// @desc    Doctor: get own appointments
// @route   GET /api/doctors/me/appointments
const getMyAppointments = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

  const { status } = req.query;
  const filter = { doctor: doctor._id };
  if (status) filter.status = status;

  const appointments = await Appointment.find(filter)
    .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
    .sort({ date: 1, timeSlot: 1 });

  res.json(appointments);
});

// @desc    Doctor: get own dashboard stats
// @route   GET /api/doctors/me/stats
const getMyStats = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

  const [total, pending, confirmed, completed, cancelled] = await Promise.all([
    Appointment.countDocuments({ doctor: doctor._id }),
    Appointment.countDocuments({ doctor: doctor._id, status: 'pending' }),
    Appointment.countDocuments({ doctor: doctor._id, status: 'confirmed' }),
    Appointment.countDocuments({ doctor: doctor._id, status: 'completed' }),
    Appointment.countDocuments({ doctor: doctor._id, status: 'cancelled' }),
  ]);

  const prescriptionsWritten = await Prescription.countDocuments({ doctor: doctor._id });

  res.json({ total, pending, confirmed, completed, cancelled, prescriptionsWritten });
});

module.exports = {
  listDoctors,
  getDoctor,
  updateMyProfile,
  getMyAppointments,
  getMyStats,
};
