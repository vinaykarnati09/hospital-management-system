import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const roleHome = { admin: '/admin', doctor: '/doctor', patient: '/patient' };

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      const redirectTo = location.state?.from || roleHome[user.role] || '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="card">
        <h1 className="text-xl font-semibold text-gray-900">Log in</h1>
        <p className="text-sm text-gray-500 mt-1">Access your patient, doctor or admin dashboard.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              name="email"
              required
              value={form.email}
              onChange={onChange}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              name="password"
              required
              value={form.password}
              onChange={onChange}
              placeholder="********"
            />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="text-sm text-gray-500 mt-5 text-center">
          New patient?{' '}
          <Link to="/register" className="text-brand-600 font-medium">
            Create an account
          </Link>
        </p>

        <div className="mt-6 pt-5 border-t border-gray-100 text-xs text-gray-400">
          <p className="font-medium text-gray-500 mb-1">Demo credentials (after running the seed script):</p>
          <p>Admin &mdash; admin@hms.com / Admin@123</p>
          <p>Doctor &mdash; ananya.rao@hms.com / Doctor@123</p>
          <p>Patient &mdash; amit.verma@example.com / Patient@123</p>
        </div>
      </div>
    </div>
  );
}
