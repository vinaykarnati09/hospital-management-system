const express = require('express');
const {
  bookAppointment,
  getAppointment,
  cancelAppointment,
  updateAppointmentStatus,
  addPrescription,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('patient'), bookAppointment);
router.get('/:id', protect, getAppointment);
router.patch('/:id/cancel', protect, authorize('patient'), cancelAppointment);
router.patch('/:id/status', protect, authorize('doctor'), updateAppointmentStatus);
router.post('/:id/prescription', protect, authorize('doctor'), addPrescription);

module.exports = router;
