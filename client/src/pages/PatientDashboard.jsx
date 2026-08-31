import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

const TABS = ['Overview', 'My Appointments', 'Prescriptions', 'Profile'];

export default function PatientDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('Overview');
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, pRes, profRes] = await Promise.all([
        api.get('/patients/me/appointments'),
        api.get('/patients/me/prescriptions'),
        api.get('/patients/me'),
      ]);
      setAppointments(aRes.data);
      setPrescriptions(pRes.data);
      setProfile(profRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load your data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const cancelAppointment = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`, {});
      toast.success('Appointment cancelled');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const upcoming = appointments.filter((a) => ['pending', 'confirmed'].includes(a.status));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Welcome, {user?.name?.split(' ')[0]}</h1>
          <p className="text-sm text-gray-500">Manage your appointments and medical records.</p>
        </div>
        <Link to="/doctors" className="btn btn-primary">
          + Book new appointment
        </Link>
      </div>

      <div className="mt-6 flex gap-1 border-b border-gray-200 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 -mb-px ${
              tab === t ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <Spinner />
        ) : tab === 'Overview' ? (
          <div className="grid sm:grid-cols-3 gap-5">
            <div className="card">
              <p className="text-sm text-gray-500">Upcoming appointments</p>
              <p className="text-3xl font-semibold text-gray-900 mt-1">{upcoming.length}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-500">Total visits</p>
              <p className="text-3xl font-semibold text-gray-900 mt-1">
                {appointments.filter((a) => a.status === 'completed').length}
              </p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-500">Prescriptions on file</p>
              <p className="text-3xl font-semibold text-gray-900 mt-1">{prescriptions.length}</p>
            </div>

            <div className="card sm:col-span-3">
              <h2 className="font-medium text-gray-900 mb-3">Next appointments</h2>
              {upcoming.length === 0 && <p className="text-sm text-gray-500">No upcoming appointments.</p>}
              <ul className="divide-y divide-gray-100">
                {upcoming.slice(0, 5).map((a) => (
                  <li key={a._id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{a.doctor?.user?.name}</p>
                      <p className="text-xs text-gray-500">
                        {format(new Date(a.date), 'dd MMM yyyy')} &middot; {a.timeSlot}
                      </p>
                    </div>
                    <StatusBadge status={a.status} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : tab === 'My Appointments' ? (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="py-2 pr-4">Doctor</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">Reason</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {appointments.map((a) => (
                  <tr key={a._id}>
                    <td className="py-3 pr-4 font-medium text-gray-900">{a.doctor?.user?.name}</td>
                    <td className="py-3 pr-4 text-gray-600">{format(new Date(a.date), 'dd MMM yyyy')}</td>
                    <td className="py-3 pr-4 text-gray-600">{a.timeSlot}</td>
                    <td className="py-3 pr-4 text-gray-600 max-w-xs truncate">{a.reason}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="py-3 pr-4">
                      {['pending', 'confirmed'].includes(a.status) && (
                        <button onClick={() => cancelAppointment(a._id)} className="btn btn-danger !px-3 !py-1 text-xs">
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {appointments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500">
                      No appointments yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : tab === 'Prescriptions' ? (
          <div className="space-y-4">
            {prescriptions.map((p) => (
              <div key={p._id} className="card">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900">{p.diagnosis}</h3>
                  <span className="text-xs text-gray-500">{format(new Date(p.createdAt), 'dd MMM yyyy')}</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">Dr. {p.doctor?.user?.name}</p>
                {p.medicines?.length > 0 && (
                  <table className="w-full text-sm mt-3">
                    <thead>
                      <tr className="text-left text-gray-500 border-b border-gray-100">
                        <th className="py-1 pr-4">Medicine</th>
                        <th className="py-1 pr-4">Dosage</th>
                        <th className="py-1 pr-4">Frequency</th>
                        <th className="py-1 pr-4">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {p.medicines.map((m, i) => (
                        <tr key={i}>
                          <td className="py-1 pr-4">{m.name}</td>
                          <td className="py-1 pr-4">{m.dosage}</td>
                          <td className="py-1 pr-4">{m.frequency}</td>
                          <td className="py-1 pr-4">{m.duration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {p.advice && <p className="text-sm text-gray-600 mt-3">Advice: {p.advice}</p>}
              </div>
            ))}
            {prescriptions.length === 0 && <p className="text-sm text-gray-500 text-center py-10">No prescriptions yet.</p>}
          </div>
        ) : (
          <ProfileTab profile={profile} onSaved={loadAll} />
        )}
      </div>
    </div>
  );
}

function ProfileTab({ profile, onSaved }) {
  const [form, setForm] = useState({
    dateOfBirth: profile?.dateOfBirth ? profile.dateOfBirth.substring(0, 10) : '',
    gender: profile?.gender || 'other',
    bloodGroup: profile?.bloodGroup || '',
    address: profile?.address || '',
    emergencyContact: profile?.emergencyContact || '',
    medicalHistory: profile?.medicalHistory || '',
  });
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/patients/me', form);
      toast.success('Profile updated');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSave} className="card max-w-xl space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Date of birth</label>
          <input className="input" type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={onChange} />
        </div>
        <div>
          <label className="label">Gender</label>
          <select className="input" name="gender" value={form.gender} onChange={onChange}>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label">Blood group</label>
        <input className="input" name="bloodGroup" value={form.bloodGroup} onChange={onChange} />
      </div>
      <div>
        <label className="label">Address</label>
        <input className="input" name="address" value={form.address} onChange={onChange} />
      </div>
      <div>
        <label className="label">Emergency contact</label>
        <input className="input" name="emergencyContact" value={form.emergencyContact} onChange={onChange} />
      </div>
      <div>
        <label className="label">Medical history</label>
        <textarea className="input" rows={3} name="medicalHistory" value={form.medicalHistory} onChange={onChange} />
      </div>
      <button type="submit" disabled={saving} className="btn btn-primary">
        {saving ? 'Saving...' : 'Save profile'}
      </button>
    </form>
  );
}
