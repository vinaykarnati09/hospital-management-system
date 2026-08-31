import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';

const TABS = ['Overview', 'Doctors', 'Patients', 'Appointments'];

export default function AdminDashboard() {
  const [tab, setTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddDoctor, setShowAddDoctor] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, dRes, pRes, aRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/doctors'),
        api.get('/admin/patients'),
        api.get('/admin/appointments'),
      ]);
      setStats(sRes.data);
      setDoctors(dRes.data);
      setPatients(pRes.data);
      setAppointments(aRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const deactivateDoctor = async (id) => {
    if (!window.confirm('Deactivate this doctor? They will no longer accept new appointments.')) return;
    try {
      await api.delete(`/admin/doctors/${id}`);
      toast.success('Doctor deactivated');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to deactivate doctor');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-gray-900">Admin dashboard</h1>
      <p className="text-sm text-gray-500">Hospital-wide overview and management.</p>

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
          <div className="grid sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {[
              ['Doctors', stats?.counts.doctors],
              ['Patients', stats?.counts.patients],
              ['Total appointments', stats?.counts.appointments],
              ['Pending', stats?.counts.pending],
              ['Confirmed', stats?.counts.confirmed],
              ['Completed', stats?.counts.completed],
              ['Cancelled', stats?.counts.cancelled],
            ].map(([label, value]) => (
              <div key={label} className="card">
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-3xl font-semibold text-gray-900 mt-1">{value ?? 0}</p>
              </div>
            ))}

            <div className="card sm:col-span-3 lg:col-span-4">
              <h2 className="font-medium text-gray-900 mb-3">Recent appointments</h2>
              <ul className="divide-y divide-gray-100">
                {stats?.recentAppointments.map((a) => (
                  <li key={a._id} className="py-3 flex items-center justify-between text-sm">
                    <span>
                      <strong className="text-gray-900">{a.patient?.user?.name}</strong> with{' '}
                      <strong className="text-gray-900">{a.doctor?.user?.name}</strong> &middot;{' '}
                      {format(new Date(a.date), 'dd MMM yyyy')}
                    </span>
                    <StatusBadge status={a.status} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : tab === 'Doctors' ? (
          <div>
            <div className="flex justify-end mb-4">
              <button onClick={() => setShowAddDoctor(true)} className="btn btn-primary">
                + Add doctor
              </button>
            </div>
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-100">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Specialization</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Fee</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {doctors.map((d) => (
                    <tr key={d._id}>
                      <td className="py-3 pr-4 font-medium text-gray-900">{d.user?.name}</td>
                      <td className="py-3 pr-4 text-gray-600">{d.specialization}</td>
                      <td className="py-3 pr-4 text-gray-600">{d.user?.email}</td>
                      <td className="py-3 pr-4 text-gray-600">₹{d.consultationFee}</td>
                      <td className="py-3 pr-4">
                        <span className={`badge ${d.isActive ? 'badge-completed' : 'badge-cancelled'}`}>
                          {d.isActive ? 'active' : 'inactive'}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        {d.isActive && (
                          <button onClick={() => deactivateDoctor(d._id)} className="btn btn-danger !px-3 !py-1 text-xs">
                            Deactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'Patients' ? (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Phone</th>
                  <th className="py-2 pr-4">Gender</th>
                  <th className="py-2 pr-4">Blood group</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {patients.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3 pr-4 font-medium text-gray-900">{p.user?.name}</td>
                    <td className="py-3 pr-4 text-gray-600">{p.user?.email}</td>
                    <td className="py-3 pr-4 text-gray-600">{p.user?.phone || '-'}</td>
                    <td className="py-3 pr-4 text-gray-600 capitalize">{p.gender}</td>
                    <td className="py-3 pr-4 text-gray-600">{p.bloodGroup || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="py-2 pr-4">Patient</th>
                  <th className="py-2 pr-4">Doctor</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {appointments.map((a) => (
                  <tr key={a._id}>
                    <td className="py-3 pr-4 font-medium text-gray-900">{a.patient?.user?.name}</td>
                    <td className="py-3 pr-4 text-gray-600">{a.doctor?.user?.name}</td>
                    <td className="py-3 pr-4 text-gray-600">{format(new Date(a.date), 'dd MMM yyyy')}</td>
                    <td className="py-3 pr-4 text-gray-600">{a.timeSlot}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddDoctor && (
        <AddDoctorModal
          onClose={() => setShowAddDoctor(false)}
          onDone={() => {
            setShowAddDoctor(false);
            loadAll();
          }}
        />
      )}
    </div>
  );
}

function AddDoctorModal({ onClose, onDone }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    specialization: '',
    qualification: '',
    experienceYears: 0,
    department: '',
    consultationFee: 0,
  });
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/doctors', form);
      toast.success('Doctor added');
      onDone();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add doctor');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-20">
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="font-semibold text-gray-900">Add a new doctor</h2>
        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Full name</label>
              <input className="input" name="name" required value={form.name} onChange={onChange} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" name="phone" value={form.phone} onChange={onChange} />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" name="email" required value={form.email} onChange={onChange} />
            </div>
            <div>
              <label className="label">Temporary password</label>
              <input className="input" type="text" name="password" required minLength={6} value={form.password} onChange={onChange} />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Specialization</label>
              <input className="input" name="specialization" required value={form.specialization} onChange={onChange} />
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
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn btn-outline flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary flex-1">
              {saving ? 'Adding...' : 'Add doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
