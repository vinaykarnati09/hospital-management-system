const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Register a new patient (public signup is always role=patient)
// @route   POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, gender, dateOfBirth, bloodGroup, address } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  const user = await User.create({ name, email, password, phone, role: 'patient' });
  const patient = await Patient.create({
    user: user._id,
    gender,
    dateOfBirth,
    bloodGroup,
    address,
  });

  const token = generateToken(user._id, user.role);
  res.status(201).json({
    token,
    user: user.toSafeObject(),
    profile: patient,
  });
});

// @desc    Login for admin / doctor / patient
// @route   POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !user.isActive) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  let profile = null;
  if (user.role === 'doctor') {
    profile = await Doctor.findOne({ user: user._id });
  } else if (user.role === 'patient') {
    profile = await Patient.findOne({ user: user._id });
  }

  const token = generateToken(user._id, user.role);
  res.json({ token, user: user.toSafeObject(), profile });
});

// @desc    Get logged-in user's info
// @route   GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = req.user;
  let profile = null;
  if (user.role === 'doctor') {
    profile = await Doctor.findOne({ user: user._id });
  } else if (user.role === 'patient') {
    profile = await Patient.findOne({ user: user._id });
  }
  res.json({ user: user.toSafeObject(), profile });
});

module.exports = { register, login, getMe };
