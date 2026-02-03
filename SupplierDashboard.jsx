import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore }          from '../../store/useStore';
import { logoutUser }        from '../../firebase/auth';

const SupplierDashboard = () => {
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
          <h1 className="text-2xl font-bold text-gray-800">🏪 Supplier Dashboard</h1>
          <p className="text-gray-500">{profile?.shopName || 'Your Shop'}</p>
        </div>
        <div className="flex gap-3">
          <Link to="/supplier/items" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">📦 Manage Items</Link>
          <button onClick={handleLogout} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">Logout</button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-blue-500">
            <p className="text-gray-500 text-sm">Shop Category</p>
            <p className="text-xl font-bold text-gray-800">{profile?.shopMajor || '—'}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-green-500">
            <p className="text-gray-500 text-sm">Shop Zone</p>
            <p className="text-xl font-bold text-gray-800">{profile?.shopZone || '—'}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-purple-500">
            <p className="text-gray-500 text-sm">Orders Today</p>
            <p className="text-xl font-bold text-gray-800">0</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-8 text-center">
          <p className="text-6xl mb-4">📦</p>
          <h2 className="text-xl font-bold text-gray-700 mb-2">No Orders Yet</h2>
          <p className="text-gray-500 mb-4">Add items so students can find your shop!</p>
          <Link to="/supplier/items" className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">+ Add Items</Link>
        </div>
      </div>
    </div>
  );
};

export default SupplierDashboard;
