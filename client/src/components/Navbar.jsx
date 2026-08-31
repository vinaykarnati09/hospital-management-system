import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleHome = { admin: '/admin', doctor: '/doctor', patient: '/patient' };

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to={user ? roleHome[user.role] : '/'} className="flex items-center gap-2 font-semibold text-gray-900">
          <span className="h-8 w-8 rounded-lg bg-brand-600 text-white flex items-center justify-center text-sm">
            H+
          </span>
          <span>HMS</span>
        </Link>

        <nav className="flex items-center gap-4">
          {!user && (
            <>
              <Link to="/doctors" className="text-sm text-gray-600 hover:text-gray-900">
                Find a doctor
              </Link>
              <Link to="/login" className="text-sm text-gray-600 hover:text-gray-900">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}

          {user && (
            <>
              <span className="hidden sm:inline text-sm text-gray-500">
                {user.name} <span className="text-gray-400">&middot; {user.role}</span>
              </span>
              <button onClick={handleLogout} className="btn btn-outline">
                Log out
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
