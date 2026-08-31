const express = require('express');
const {
  getStats,
  createDoctor,
  listAllDoctors,
  updateDoctor,
  deleteDoctor,
  listAllPatients,
  listAllAppointments,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getStats);

router.get('/doctors', listAllDoctors);
router.post('/doctors', createDoctor);
router.put('/doctors/:id', updateDoctor);
router.delete('/doctors/:id', deleteDoctor);

router.get('/patients', listAllPatients);

router.get('/appointments', listAllAppointments);

module.exports = router;
