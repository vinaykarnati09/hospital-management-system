import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

const TABS = ['Overview', 'Appointments', 'Profile'];

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [prescribingFor, setPrescribingFor] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, aRes] = await Promise.all([
        api.get('/doctors/me/stats'),
        api.get('/doctors/me/appointments'),
      ]);
      setStats(sRes.data);
      setAppointments(aRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      toast.success(`Appointment marked ${status}`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const filtered = statusFilter ? appointments.filter((a) => a.status === statusFilter) : appointments;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-gray-900">Welcome, Dr. {user?.name?.split(' ').pop()}</h1>
      <p className="text-sm text-gray-500">Manage your appointments and patient care.</p>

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
          <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {[
              ['Total appointments', stats?.total],
              ['Pending', stats?.pending],
              ['Confirmed', stats?.confirmed],
              ['Completed', stats?.completed],
              ['Prescriptions written', stats?.prescriptionsWritten],
            ].map(([label, value]) => (
              <div key={label} className="card">
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-3xl font-semibold text-gray-900 mt-1">{value ?? 0}</p>
              </div>
            ))}
          </div>
        ) : tab === 'Appointments' ? (
          <div>
            <div className="flex gap-2 mb-4 flex-wrap">
              {['', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
                <button
                  key={s || 'all'}
                  onClick={() => setStatusFilter(s)}
                  className={`btn ${statusFilter === s ? 'btn-primary' : 'btn-outline'} !py-1 !px-3 text-xs capitalize`}
                >
                  {s || 'All'}
                </button>
              ))}
            </div>

            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-100">
                    <th className="py-2 pr-4">Patient</th>
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Time</th>
                    <th className="py-2 pr-4">Reason</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((a) => (
                    <tr key={a._id}>
                      <td className="py-3 pr-4 font-medium text-gray-900">{a.patient?.user?.name}</td>
                      <td className="py-3 pr-4 text-gray-600">{format(new Date(a.date), 'dd MMM yyyy')}</td>
                      <td className="py-3 pr-4 text-gray-600">{a.timeSlot}</td>
                      <td className="py-3 pr-4 text-gray-600 max-w-xs truncate">{a.reason}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="py-3 pr-4 space-x-2 whitespace-nowrap">
                        {a.status === 'pending' && (
                          <button onClick={() => updateStatus(a._id, 'confirmed')} className="btn btn-secondary !px-3 !py-1 text-xs">
                            Confirm
                          </button>
                        )}
                        {['pending', 'confirmed'].includes(a.status) && (
                          <button onClick={() => setPrescribingFor(a)} className="btn btn-primary !px-3 !py-1 text-xs">
                            Prescribe &amp; complete
                          </button>
                        )}
                        {['pending', 'confirmed'].includes(a.status) && (
                          <button onClick={() => updateStatus(a._id, 'cancelled')} className="btn btn-danger !px-3 !py-1 text-xs">
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-gray-500">
                        No appointments in this view.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <DoctorProfileTab onSaved={loadAll} />
        )}
      </div>

      {prescribingFor && (
        <PrescriptionModal
          appointment={prescribingFor}
          onClose={() => setPrescribingFor(null)}
          onDone={() => {
            setPrescribingFor(null);
            loadAll();
          }}
        />
      )}
    </div>
  );
}

function PrescriptionModal({ appointment, onClose, onDone }) {
  const [diagnosis, setDiagnosis] = useState('');
  const [advice, setAdvice] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: '', duration: '' }]);
  const [saving, setSaving] = useState(false);

  const updateMedicine = (i, field, value) => {
    const next = [...medicines];
    next[i][field] = value;
    setMedicines(next);
  };

  const addMedicine = () => setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '' }]);
  const removeMedicine = (i) => setMedicines(medicines.filter((_, idx) => idx !== i));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/appointments/${appointment._id}/prescription`, {
        diagnosis,
        advice,
        medicines: medicines.filter((m) => m.name.trim()),
      });
      toast.success('Prescription saved and appointment marked completed');
      onDone();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save prescription');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-20">
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="font-semibold text-gray-900">
          Prescription for {appointment.patient?.user?.name}
        </h2>
        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <div>
            <label className="label">Diagnosis</label>
            <input className="input" required value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
          </div>

          <div>
            <label className="label">Medicines</label>
            <div className="space-y-2">
              {medicines.map((m, i) => (
                <div key={i} className="grid grid-cols-4 gap-2">
                  <input
                    className="input col-span-1"
                    placeholder="Name"
                    value={m.name}
                    onChange={(e) => updateMedicine(i, 'name', e.target.value)}
                  />
                  <input
                    className="input col-span-1"
                    placeholder="Dosage"
                    value={m.dosage}
                    onChange={(e) => updateMedicine(i, 'dosage', e.target.value)}
                  />
                  <input
                    className="input col-span-1"
                    placeholder="Frequency"
                    value={m.frequency}
                    onChange={(e) => updateMedicine(i, 'frequency', e.target.value)}
                  />
                  <div className="col-span-1 flex gap-1">
                    <input
                      className="input"
                      placeholder="Duration"
                      value={m.duration}
                      onChange={(e) => updateMedicine(i, 'duration', e.target.value)}
                    />
                    {medicines.length > 1 && (
                      <button type="button" onClick={() => removeMedicine(i)} className="text-gray-400 hover:text-red-600 px-1">
                        &times;
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={addMedicine} className="text-xs text-brand-600 mt-2">
              + Add another medicine
            </button>
          </div>

          <div>
            <label className="label">Advice</label>
            <textarea className="input" rows={2} value={advice} onChange={(e) => setAdvice(e.target.value)} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn btn-outline flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary flex-1">
              {saving ? 'Saving...' : 'Save & complete visit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DoctorProfileTab({ onSaved }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => {
      setForm({
        specialization: data.profile?.specialization || '',
        qualification: data.profile?.qualification || '',
        experienceYears: data.profile?.experienceYears || 0,
        department: data.profile?.department || '',
        consultationFee: data.profile?.consultationFee || 0,
        bio: data.profile?.bio || '',
      });
    });
  }, []);

  if (!form) return <Spinner />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/doctors/me', form);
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
          <label className="label">Specialization</label>
          <input className="input" name="specialization" value={form.specialization} onChange={onChange} />
        </div>
        <div>
          <label className="label">Department</label>
          <input className="input" name="department" value={form.department} onChange={onChange} />
        </div>
      </div>
      <div>
        <label className="label">Qualification</label>
        <input className="input" name="qualification" value={form.qualification} onChange={onChange} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Experience (years)</label>
          <input className="input" type="number" min="0" name="experienceYears" value={form.experienceYears} onChange={onChange} />
        </div>
        <div>
          <label className="label">Consultation fee (₹)</label>
          <input className="input" type="number" min="0" name="consultationFee" value={form.consultationFee} onChange={onChange} />
        </div>
      </div>
      <div>
        <label className="label">Bio</label>
        <textarea className="input" rows={3} name="bio" value={form.bio} onChange={onChange} />
      </div>
      <button type="submit" disabled={saving} className="btn btn-primary">
        {saving ? 'Saving...' : 'Save profile'}
      </button>
    </form>
  );
}
