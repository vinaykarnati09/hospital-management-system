import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM',
];

export default function DoctorDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/doctors/${id}`).then(({ data }) => setDoctor(data)).finally(() => setLoading(false));
  }, [id]);

  const minDate = new Date().toISOString().split('T')[0];

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in as a patient to book an appointment');
      navigate('/login', { state: { from: `/doctors/${id}` } });
      return;
    }
    if (user.role !== 'patient') {
      toast.error('Only patient accounts can book appointments');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/appointments', { doctorId: id, date, timeSlot, reason });
      toast.success('Appointment booked successfully!');
      navigate('/patient');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner />;
  if (!doctor) return <p className="text-center py-16 text-gray-500">Doctor not found.</p>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-5 gap-6">
      <div className="md:col-span-2 card h-fit">
        <div
          className="h-16 w-16 rounded-full flex items-center justify-center text-white text-xl font-semibold"
          style={{ backgroundColor: doctor.user?.avatarColor || '#2563eb' }}
        >
          {doctor.user?.name?.charAt(0) || 'D'}
        </div>
        <h1 className="mt-4 text-lg font-semibold text-gray-900">{doctor.user?.name}</h1>
        <p className="text-brand-600 text-sm">{doctor.specialization}</p>
        <dl className="mt-4 text-sm text-gray-600 space-y-2">
          <div className="flex justify-between"><dt>Qualification</dt><dd>{doctor.qualification}</dd></div>
          <div className="flex justify-between"><dt>Experience</dt><dd>{doctor.experienceYears} years</dd></div>
          <div className="flex justify-between"><dt>Department</dt><dd>{doctor.department}</dd></div>
          <div className="flex justify-between"><dt>Fee</dt><dd>₹{doctor.consultationFee}</dd></div>
          <div className="flex justify-between"><dt>Available</dt><dd>{(doctor.availableDays || []).join(', ')}</dd></div>
        </dl>
        {doctor.bio && <p className="mt-4 text-sm text-gray-500">{doctor.bio}</p>}
        <Link to="/doctors" className="mt-5 inline-block text-sm text-brand-600">
          &larr; Back to all doctors
        </Link>
      </div>

      <div className="md:col-span-3 card">
        <h2 className="font-semibold text-gray-900">Book an appointment</h2>
        <form onSubmit={handleBook} className="mt-4 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Date</label>
              <input
                className="input"
                type="date"
                min={minDate}
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Time slot</label>
              <select className="input" required value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                <option value="">Select a time</option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Reason for visit</label>
            <textarea
              className="input"
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Briefly describe your symptoms or reason for the visit"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn btn-primary w-full">
            {submitting ? 'Booking...' : 'Confirm booking'}
          </button>
          {!user && (
            <p className="text-xs text-gray-500 text-center">
              You'll be asked to log in or create a patient account first.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
