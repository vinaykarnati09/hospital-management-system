import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Spinner from '../components/Spinner';

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/doctors', { params: search ? { search } : {} });
        setDoctors(data);
      } finally {
        setLoading(false);
      }
    };
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-gray-900">Find a doctor</h1>
        <input
          className="input sm:w-72"
          placeholder="Search by name or specialization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((doc) => (
            <Link key={doc._id} to={`/doctors/${doc._id}`} className="card hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <div
                  className="h-11 w-11 rounded-full flex items-center justify-center text-white font-semibold"
                  style={{ backgroundColor: doc.user?.avatarColor || '#2563eb' }}
                >
                  {doc.user?.name?.charAt(0) || 'D'}
                </div>
                <div>
                  <h2 className="font-medium text-gray-900">{doc.user?.name}</h2>
                  <p className="text-sm text-brand-600">{doc.specialization}</p>
                </div>
              </div>
              <div className="mt-4 text-sm text-gray-500 space-y-1">
                <p>{doc.qualification}</p>
                <p>{doc.experienceYears} yrs experience &middot; ₹{doc.consultationFee} fee</p>
              </div>
            </Link>
          ))}
          {doctors.length === 0 && (
            <p className="text-sm text-gray-500 col-span-full text-center py-10">No doctors found.</p>
          )}
        </div>
      )}
    </div>
  );
}
