import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { Waves, LogOut } from 'lucide-react';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import ReportHazard from './pages/ReportHazard';
import Analytics from './pages/Analytics';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" state={{ from: '/report' }} replace />;
  }
  return children;
}

function AdminRoute({ children }) {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!token || user?.role !== 'official') {
    return <Navigate to="/login" state={{ from: '/admin' }} replace />;
  }
  return children;
}

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 sm:px-10 py-3.5 bg-[#07141d]/90 backdrop-blur-md border-b border-teal-950/80">
      <Link to="/" className="flex items-center gap-2.5">
        <Waves className="w-5 h-5 text-teal-400" />
        <span className="text-sm font-extrabold tracking-[0.15em] text-white uppercase">
          OceanWatch
        </span>
      </Link>

      <div className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-300">
        <Link to="/" className="hover:text-teal-400 transition">Home</Link>
        <Link to="/map" className="hover:text-teal-400 transition">Live Map</Link>
        <Link to="/report" className="hover:text-teal-400 transition">Report Hazard</Link>
        <Link to="/analytics" className="hover:text-teal-400 transition">Social Analytics</Link>
        {user?.role === 'official' && (
          <Link to="/admin" className="text-teal-400 font-semibold hover:underline">
            Admin Panel
          </Link>
        )}
      </div>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <span className="hidden sm:inline text-xs font-medium text-slate-300">
              {user.name}
            </span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="px-4 py-2 rounded-md bg-teal-400 hover:bg-teal-300 text-[#07141d] text-xs font-bold transition"
          >
            Login / Sign Up
          </Link>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/map" element={<Dashboard />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/report"
          element={
            <ProtectedRoute>
              <ReportHazard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}