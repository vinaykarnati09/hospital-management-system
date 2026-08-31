import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleHome = { admin: '/admin', doctor: '/doctor', patient: '/patient' };

const features = [
  {
    title: 'Book appointments in seconds',
    desc: 'Browse doctors by specialization, pick an open time slot, and confirm your visit online.',
  },
  {
    title: 'Track your medical history',
    desc: 'Patients can view past visits, prescriptions and doctor notes from one dashboard.',
  },
  {
    title: 'Doctor workflow built-in',
    desc: 'Doctors manage their schedule, update appointment status, and issue digital prescriptions.',
  },
  {
    title: 'Admin oversight',
    desc: 'Admins onboard doctors, monitor hospital-wide stats, and keep tabs on every appointment.',
  },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center max-w-2xl mx-auto">
        <span className="badge badge-confirmed mb-4">MERN Stack Demo Project</span>
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Hospital Management System</h1>
        <p className="mt-4 text-gray-600">
          A full-stack appointment &amp; patient management platform for hospitals &mdash; built with MongoDB,
          Express, React and Node.js.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          {user ? (
            <Link to={roleHome[user.role]} className="btn btn-primary text-base px-6 py-3">
              Go to my dashboard
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary text-base px-6 py-3">
                Get started
              </Link>
              <Link to="/doctors" className="btn btn-outline text-base px-6 py-3">
                Browse doctors
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="mt-16 grid sm:grid-cols-2 gap-5">
        {features.map((f) => (
          <div key={f.title} className="card text-left">
            <h2 className="text-base font-semibold text-gray-900">{f.title}</h2>
            <p className="mt-2 text-sm text-gray-600">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
