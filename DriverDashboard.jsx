import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore }    from '../../store/useStore';
import { logoutUser }  from '../../firebase/auth';

const DriverDashboard = () => {
  const navigate               = useNavigate();
  const { profile, clearUser } = useStore();

  const handleLogout = async () => {
    await logoutUser();
    clearUser();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow px-4 py-4 flex justify-between items-center max-w-7xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">🚗 Driver Dashboard</h1>
          <p className="text-gray-500">Welcome, {profile?.firstName || 'Driver'}</p>
        </div>
        <button onClick={handleLogout} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">Logout</button>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-blue-500">
            <p className="text-gray-500 text-sm">Vehicle</p>
            <p className="text-xl font-bold text-gray-800">{profile?.vehicle || '—'}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-green-500">
            <p className="text-gray-500 text-sm">Deliveries Today</p>
            <p className="text-xl font-bold text-gray-800">0</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-yellow-500">
            <p className="text-gray-500 text-sm">Earnings</p>
            <p className="text-xl font-bold text-gray-800">0 EGP</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-8 text-center">
          <p className="text-6xl mb-4">🛵</p>
          <h2 className="text-xl font-bold text-gray-700 mb-2">No Available Orders</h2>
          <p className="text-gray-500">Orders will appear here when suppliers confirm them.</p>
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
