import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    gender: 'other',
    dateOfBirth: '',
    bloodGroup: '',
    address: '',
  });
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Account created. Welcome, ${user.name}!`);
      navigate('/patient', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="card">
        <h1 className="text-xl font-semibold text-gray-900">Create a patient account</h1>
        <p className="text-sm text-gray-500 mt-1">Book and track your hospital appointments online.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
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

          <div>
            <label className="label">Email</label>
            <input className="input" type="email" name="email" required value={form.email} onChange={onChange} />
          </div>

          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              name="password"
              required
              minLength={6}
              value={form.password}
              onChange={onChange}
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Gender</label>
              <select className="input" name="gender" value={form.gender} onChange={onChange}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Date of birth</label>
              <input className="input" type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={onChange} />
            </div>
            <div>
              <label className="label">Blood group</label>
              <input className="input" name="bloodGroup" placeholder="O+" value={form.bloodGroup} onChange={onChange} />
            </div>
          </div>

          <div>
            <label className="label">Address</label>
            <input className="input" name="address" value={form.address} onChange={onChange} />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-gray-500 mt-5 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-600 font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
