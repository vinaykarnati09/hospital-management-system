const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Prescription = require('../models/Prescription');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Patient: book a new appointment
// @route   POST /api/appointments
const bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, reason } = req.body;
  if (!doctorId || !date || !timeSlot || !reason) {
    return res.status(400).json({ message: 'doctorId, date, timeSlot and reason are required' });
  }

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isActive) {
    return res.status(404).json({ message: 'Doctor not found or unavailable' });
  }

  const patient = await Patient.findOne({ user: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

  const clash = await Appointment.findOne({
    doctor: doctorId,
    date: new Date(date),
    timeSlot,
    status: { $in: ['pending', 'confirmed'] },
  });
  if (clash) {
    return res.status(409).json({ message: 'This time slot is already booked. Please choose another.' });
  }

  const appointment = await Appointment.create({
    patient: patient._id,
    doctor: doctorId,
    date,
    timeSlot,
    reason,
  });

  const populated = await appointment.populate([
    { path: 'doctor', populate: { path: 'user', select: 'name email' } },
    { path: 'patient', populate: { path: 'user', select: 'name email' } },
  ]);

  res.status(201).json(populated);
});

// @desc    Get single appointment (patient/doctor who owns it, or admin)
// @route   GET /api/appointments/:id
const getAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email phone' } })
    .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } });

  if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient || String(appointment.patient._id) !== String(patient._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor || String(appointment.doctor._id) !== String(doctor._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
  }

  res.json(appointment);
});

// @desc    Patient: cancel own appointment
// @route   PATCH /api/appointments/:id/cancel
const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

  const patient = await Patient.findOne({ user: req.user._id });
  if (!patient || String(appointment.patient) !== String(patient._id)) {
    return res.status(403).json({ message: 'Access denied' });
  }

  if (['completed', 'cancelled'].includes(appointment.status)) {
    return res.status(400).json({ message: `Cannot cancel a ${appointment.status} appointment` });
  }

  appointment.status = 'cancelled';
  appointment.cancelReason = req.body.reason || 'Cancelled by patient';
  await appointment.save();
  res.json(appointment);
});

// @desc    Doctor: update appointment status (confirm/complete/cancel) + notes
// @route   PATCH /api/appointments/:id/status
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status, notes } = req.body;
  const allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: `status must be one of: ${allowed.join(', ')}` });
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor || String(appointment.doctor) !== String(doctor._id)) {
    return res.status(403).json({ message: 'Access denied' });
  }

  appointment.status = status;
  if (notes !== undefined) appointment.notes = notes;
  await appointment.save();
  res.json(appointment);
});

// @desc    Doctor: add a prescription for a completed/confirmed appointment
// @route   POST /api/appointments/:id/prescription
const addPrescription = asyncHandler(async (req, res) => {
  const { diagnosis, medicines, advice, followUpDate } = req.body;
  if (!diagnosis) return res.status(400).json({ message: 'diagnosis is required' });

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor || String(appointment.doctor) !== String(doctor._id)) {
    return res.status(403).json({ message: 'Access denied' });
  }

  const existing = await Prescription.findOne({ appointment: appointment._id });
  if (existing) {
    return res.status(409).json({ message: 'A prescription already exists for this appointment' });
  }

  const prescription = await Prescription.create({
    appointment: appointment._id,
    patient: appointment.patient,
    doctor: doctor._id,
    diagnosis,
    medicines: medicines || [],
    advice,
    followUpDate,
  });

  appointment.status = 'completed';
  await appointment.save();

  res.status(201).json(prescription);
});

module.exports = {
  bookAppointment,
  getAppointment,
  cancelAppointment,
  updateAppointmentStatus,
  addPrescription,
};
