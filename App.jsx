// FIX BUG 6 — this file did not exist.
// Provides: BrowserRouter, all routes, auth-state sync on first load.

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { useStore }      from './store/useStore';
import { onAuthChange }  from './firebase/auth';
import { getUser }       from './firebase/database';

import HomePage              from './pages/HomePage.jsx';
import Login                 from './pages/auth/Login.jsx';
import Register              from './pages/auth/Register.jsx';
import StudentHome           from './pages/student/StudentHome.jsx';
import SupplierDashboard     from './pages/supplier/SupplierDashboard.jsx';
import ManageItems           from './pages/supplier/ManageItems.jsx';
import DriverDashboard       from './pages/driver/DriverDashboard.jsx';

// ── guards ────────────────────────────────────────────
const RequireAuth = ({ children }) => {
  const { user } = useStore();
  return user ? children : <Navigate to="/login" replace />;
};

const RequireGuest = ({ children }) => {
  const { user } = useStore();
  return !user ? children : <Navigate to="/" replace />;
};

// ── after login, pick the right dashboard ─────────────
const RoleRedirect = () => {
  const { profile } = useStore();
  if (!profile) return <div className="min-h-screen flex items-center justify-center text-gray-500 text-xl">Loading…</div>;
  if (profile.role === 'supplier') return <Navigate to="/supplier"  replace />;
  if (profile.role === 'driver')   return <Navigate to="/driver"    replace />;
  return <Navigate to="/student" replace />;
};

// ── root component ─────────────────────────────────────
const App = () => {
  const { setUser } = useStore();

  // On hard-refresh Firebase still knows who is signed in.
  // Pull that into Zustand so guards work immediately.
  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        const result = await getUser(firebaseUser.uid);
        setUser(firebaseUser, result.success ? result.data : {});
      } else {
        setUser(null, null);
      }
    });
    return unsubscribe;
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* public */}
        <Route path="/"         element={<HomePage />} />
        <Route path="/login"    element={<RequireGuest><Login    /></RequireGuest>} />
        <Route path="/register" element={<RequireGuest><Register /></RequireGuest>} />

        {/* after login — redirects to the right dashboard */}
        <Route path="/dashboard" element={<RequireAuth><RoleRedirect /></RequireAuth>} />

        {/* student */}
        <Route path="/student" element={<RequireAuth><StudentHome /></RequireAuth>} />

        {/* supplier */}
        <Route path="/supplier"       element={<RequireAuth><SupplierDashboard /></RequireAuth>} />
        <Route path="/supplier/items" element={<RequireAuth><ManageItems       /></RequireAuth>} />

        {/* driver */}
        <Route path="/driver" element={<RequireAuth><DriverDashboard /></RequireAuth>} />

        {/* catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
