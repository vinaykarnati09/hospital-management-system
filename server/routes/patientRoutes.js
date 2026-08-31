const express = require('express');
const {
  getMyProfile,
  updateMyProfile,
  getMyAppointments,
  getMyPrescriptions,
} = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('patient'));

router.get('/me', getMyProfile);
router.put('/me', updateMyProfile);
router.get('/me/appointments', getMyAppointments);
router.get('/me/prescriptions', getMyPrescriptions);

module.exports = router;
