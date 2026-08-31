const express = require('express');
const {
  listDoctors,
  getDoctor,
  updateMyProfile,
  getMyAppointments,
  getMyStats,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Doctor-only "me" routes must come before the public "/:id" route
router.get('/me/appointments', protect, authorize('doctor'), getMyAppointments);
router.get('/me/stats', protect, authorize('doctor'), getMyStats);
router.put('/me', protect, authorize('doctor'), updateMyProfile);

router.get('/', listDoctors);
router.get('/:id', getDoctor);

module.exports = router;
