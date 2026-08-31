/**
 * Seed script: wipes existing data and creates:
 *  - 1 admin account (from .env: ADMIN_EMAIL / ADMIN_PASSWORD)
 *  - 4 sample doctors (password: Doctor@123)
 *  - 3 sample patients (password: Patient@123)
 *  - a handful of sample appointments
 *
 * Run with:  npm run seed   (from inside /server, after setting up .env)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');
const Prescription = require('./models/Prescription');

const DOCTOR_PASSWORD = 'Doctor@123';
const PATIENT_PASSWORD = 'Patient@123';

const doctorsData = [
  {
    name: 'Dr. Ananya Rao',
    email: 'ananya.rao@hms.com',
    specialization: 'Cardiology',
    qualification: 'MBBS, MD (Cardiology)',
    experienceYears: 12,
    department: 'Cardiology',
    consultationFee: 800,
    bio: 'Specialist in interventional cardiology and heart failure management.',
  },
  {
    name: 'Dr. Vikram Mehta',
    email: 'vikram.mehta@hms.com',
    specialization: 'Orthopedics',
    qualification: 'MBBS, MS (Ortho)',
    experienceYears: 9,
    department: 'Orthopedics',
    consultationFee: 700,
    bio: 'Focuses on sports injuries and joint replacement surgery.',
  },
  {
    name: 'Dr. Priya Nair',
    email: 'priya.nair@hms.com',
    specialization: 'Pediatrics',
    qualification: 'MBBS, MD (Pediatrics)',
    experienceYears: 7,
    department: 'Pediatrics',
    consultationFee: 600,
    bio: 'Cares for infants, children and adolescents with a gentle approach.',
  },
  {
    name: 'Dr. Rahul Sharma',
    email: 'rahul.sharma@hms.com',
    specialization: 'Dermatology',
    qualification: 'MBBS, MD (Dermatology)',
    experienceYears: 10,
    department: 'Dermatology',
    consultationFee: 650,
    bio: 'Treats skin, hair and nail conditions using evidence-based care.',
  },
];

const patientsData = [
  {
    name: 'Amit Verma',
    email: 'amit.verma@example.com',
    gender: 'male',
    bloodGroup: 'B+',
    address: '12 MG Road, Bengaluru',
  },
  {
    name: 'Sneha Iyer',
    email: 'sneha.iyer@example.com',
    gender: 'female',
    bloodGroup: 'O+',
    address: '45 Park Street, Kolkata',
  },
  {
    name: 'Karan Kapoor',
    email: 'karan.kapoor@example.com',
    gender: 'male',
    bloodGroup: 'A+',
    address: '7 Anna Salai, Chennai',
  },
];

const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d;
};

const seed = async () => {
  await connectDB();
  console.log('Connected. Wiping existing collections...');

  await Promise.all([
    User.deleteMany({}),
    Doctor.deleteMany({}),
    Patient.deleteMany({}),
    Appointment.deleteMany({}),
    Prescription.deleteMany({}),
  ]);

  console.log('Creating admin...');
  const admin = await User.create({
    name: process.env.ADMIN_NAME || 'Hospital Admin',
    email: (process.env.ADMIN_EMAIL || 'admin@hms.com').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
    role: 'admin',
  });

  console.log('Creating doctors...');
  const doctors = [];
  for (const d of doctorsData) {
    const user = await User.create({
      name: d.name,
      email: d.email,
      password: DOCTOR_PASSWORD,
      role: 'doctor',
      phone: '9' + Math.floor(100000000 + Math.random() * 899999999),
    });
    const doctor = await Doctor.create({
      user: user._id,
      specialization: d.specialization,
      qualification: d.qualification,
      experienceYears: d.experienceYears,
      department: d.department,
      consultationFee: d.consultationFee,
      bio: d.bio,
    });
    doctors.push(doctor);
  }

  console.log('Creating patients...');
  const patients = [];
  for (const p of patientsData) {
    const user = await User.create({
      name: p.name,
      email: p.email,
      password: PATIENT_PASSWORD,
      role: 'patient',
      phone: '9' + Math.floor(100000000 + Math.random() * 899999999),
    });
    const patient = await Patient.create({
      user: user._id,
      gender: p.gender,
      bloodGroup: p.bloodGroup,
      address: p.address,
      dateOfBirth: new Date(1985 + Math.floor(Math.random() * 20), 1, 1),
    });
    patients.push(patient);
  }

  console.log('Creating sample appointments...');
  await Appointment.create([
    {
      patient: patients[0]._id,
      doctor: doctors[0]._id,
      date: daysFromNow(2),
      timeSlot: '10:00 AM',
      reason: 'Chest pain and shortness of breath',
      status: 'confirmed',
    },
    {
      patient: patients[1]._id,
      doctor: doctors[2]._id,
      date: daysFromNow(1),
      timeSlot: '11:30 AM',
      reason: "Child's routine vaccination",
      status: 'pending',
    },
    {
      patient: patients[2]._id,
      doctor: doctors[1]._id,
      date: daysFromNow(-3),
      timeSlot: '02:00 PM',
      reason: 'Knee pain after sports injury',
      status: 'completed',
      notes: 'Recommended physiotherapy for 4 weeks.',
    },
  ]);

  console.log('\nSeed complete!\n');
  console.log('Login credentials:');
  console.log(`  Admin:   ${admin.email} / ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
  console.log(`  Doctor:  ${doctorsData[0].email} / ${DOCTOR_PASSWORD}  (and 3 more doctors, same password)`);
  console.log(`  Patient: ${patientsData[0].email} / ${PATIENT_PASSWORD}  (and 2 more patients, same password)`);

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
