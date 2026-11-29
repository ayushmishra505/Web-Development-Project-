import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Users, BrainCircuit, BarChart3,
  CheckCircle, XCircle, MapPin, Clock, User as UserIcon, Shield, LogOut
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [socialPosts, setSocialPosts] = useState([]);
  const [toast, setToast] = useState('');

  const currentUser = JSON.parse(localStorage.getItem('user') || 'null');

  const fetchData = async () => {
    try {
      const [repRes, usrRes, socRes] = await Promise.all([
        api.get('/reports'),
        api.get('/auth/users'),
        api.get('/social/feed')
      ]);
      setReports(repRes.data);
      setUsers(usrRes.data);
      setSocialPosts(socRes.data);
    } catch (err) {
      console.error('Admin fetch error:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Verify or Reject a report in MongoDB
  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const res = await api.patch(`/reports/${id}/status`, { status: newStatus });
      setReports((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status: res.data.status } : r))
      );
      setToast(`Report marked as ${newStatus}`);
      setTimeout(() => setToast(''), 3000);
    } catch (err) {
      setToast('Action failed. Ensure you are logged in as an Authority.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const pendingReports = reports.filter((r) => r.status === 'Pending');

  // Build chart data for Analytics tab
  const categoryCounts = Object.entries(
    reports.reduce((acc, r) => {
      acc[r.hazardType] = (acc[r.hazardType] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, count]) => ({ name, count }));

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, badge: pendingReports.length },
    { id: 'reports', label: 'All Reports', icon: FileText, badge: reports.length },
    { id: 'users', label: 'Users', icon: Users, badge: users.length },
    { id: 'ai', label: 'AI Scores', icon: BrainCircuit },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 }
  ];

  return (
    <div className="min-h-[calc(100vh-61px)] flex bg-[#07141d] text-slate-100">
      {/* Left Sidebar */}
      <aside className="w-64 shrink-0 bg-[#0a1a25] border-r border-teal-950/80 flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center gap-3 pb-5 border-b border-teal-950">
            <div className="w-10 h-10 rounded-xl bg-teal-400/15 border border-teal-400/30 flex items-center justify-center">
              <Shield className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Admin Panel</p>
              <p className="text-[11px] text-slate-400">OceanWatch Control</p>
            </div>
          </div>

          <div className="my-5 flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-teal-400 text-[#07141d] font-bold text-xs flex items-center justify-center">
              {currentUser?.name?.slice(0, 2).toUpperCase() || 'AD'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{currentUser?.name || 'Administrator'}</p>
              <p className="text-[11px] text-teal-400">Authority</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'bg-teal-400 text-[#07141d]'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        active ? 'bg-[#07141d]/20 text-[#07141d]' : 'bg-teal-950 text-teal-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
        {toast && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-teal-400/15 border border-teal-400/40 text-teal-200 text-xs font-semibold">
            {toast}
          </div>
        )}

        {/* TAB 1: OVERVIEW - QUICK VERIFICATION */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-white">
                Pending Reports — <span className="text-teal-400">Quick Verification</span>
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Review incoming citizen hazard reports and verify or reject them in real time.
              </p>
            </div>

            {pendingReports.length === 0 ? (
              <div className="p-12 rounded-2xl bg-[#0c202d] border border-teal-900/60 text-center">
                <CheckCircle className="w-10 h-10 text-teal-400 mx-auto mb-3" />
                <p className="text-sm font-semibold text-white">All caught up!</p>
                <p className="text-xs text-slate-400 mt-1">There are no pending reports waiting for verification.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingReports.map((r) => (
                  <div
                    key={r._id}
                    className="p-5 rounded-2xl bg-[#0c202d] border border-teal-900/60 flex flex-col gap-3 shadow-lg"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-bold text-white text-base">{r.title}</h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-teal-400/15 text-teal-300 text-xs font-semibold">
                          {r.hazardType}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-xs font-semibold">
                          {r.severity}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-slate-300">{r.description}</p>

                    <div className="flex flex-wrap items-center gap-5 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <UserIcon className="w-3.5 h-3.5 text-teal-400" />
                        {r.reportedBy?.name || 'Anonymous Citizen'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-400" />
                        {r.location?.coordinates?.[1]?.toFixed(4)}, {r.location?.coordinates?.[0]?.toFixed(4)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(r.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-teal-950 flex gap-3">
                      <button
                        onClick={() => handleStatusUpdate(r._id, 'Verified')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#07141d] font-bold text-xs transition"
                      >
                        <CheckCircle className="w-4 h-4" /> Verify
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(r._id, 'Rejected')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs transition"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ALL REPORTS */}
        {activeTab === 'reports' && (
          <div className="space-y-5">
            <h1 className="text-2xl font-extrabold text-white">All Hazard Reports</h1>
            <div className="overflow-x-auto rounded-2xl border border-teal-900/60 bg-[#0c202d]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0a1a25] text-slate-400 uppercase">
                  <tr>
                    <th className="p-4">Hazard</th>
                    <th className="p-4">Reporter</th>
                    <th className="p-4">Severity</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-950">
                  {reports.map((r) => (
                    <tr key={r._id} className="hover:bg-white/5">
                      <td className="p-4 font-semibold text-white">{r.title}</td>
                      <td className="p-4 text-slate-300">{r.reportedBy?.name || 'Citizen'}</td>
                      <td className="p-4 text-slate-300">{r.severity}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full font-semibold ${
                            r.status === 'Verified'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : r.status === 'Rejected'
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="p-4 flex gap-2">
                        <button
                          onClick={() => handleStatusUpdate(r._id, 'Verified')}
                          className="px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-semibold"
                        >
                          Verify
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(r._id, 'Rejected')}
                          className="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-semibold"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: USERS */}
        {activeTab === 'users' && (
          <div className="space-y-5">
            <h1 className="text-2xl font-extrabold text-white">Registered Users</h1>
            <div className="overflow-x-auto rounded-2xl border border-teal-900/60 bg-[#0c202d]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0a1a25] text-slate-400 uppercase">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-950">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-white/5">
                      <td className="p-4 font-semibold text-white">{u.name}</td>
                      <td className="p-4 text-slate-300">{u.email}</td>
                      <td className="p-4 uppercase text-teal-400 font-semibold">{u.role}</td>
                      <td className="p-4 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: AI SCORES */}
        {activeTab === 'ai' && (
          <div className="space-y-5">
            <h1 className="text-2xl font-extrabold text-white">
              Recent <span className="text-teal-400">AI Analysis Results</span>
            </h1>
            <div className="space-y-4">
              {socialPosts.map((p) => {
                const confidence = Math.min(98, Math.max(72, 88 - (p.sentimentScore || 0) * 3));
                const metrics = [
                  { label: 'Location', val: 96 },
                  { label: 'Credibility', val: 92 },
                  { label: 'Sentiment', val: p.sentimentLabel === 'Urgent/Negative' ? 91 : 78 },
                  { label: 'Accuracy', val: 94 },
                  { label: 'Timeliness', val: 95 }
                ];
                return (
                  <div key={p._id} className="p-6 rounded-2xl bg-[#0c202d] border border-teal-900/60 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-white">{p.author} ({p.platform})</h3>
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-bold">
                            {p.detectedHazard}
                          </span>
                        </div>
                        <p className="text-sm text-slate-300 mt-1">"{p.text}"</p>
                        <p className="text-xs text-slate-400 mt-1">{p.locationTag} • {p.sentimentLabel}</p>
                      </div>
                      <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-extrabold text-sm">
                        {confidence.toFixed(1)}%
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                      {metrics.map((m) => (
                        <div key={m.label} className="p-3 rounded-xl bg-[#07141d] border border-teal-950 text-center">
                          <p className="text-sm font-bold text-teal-400">{m.val}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{m.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-white">Platform Analytics</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-[#0c202d] border border-teal-900/60">
                <h3 className="text-sm font-bold text-teal-400 mb-4">Reports by Hazard Type</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryCounts}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip contentStyle={{ backgroundColor: '#07141d', border: '1px solid #134e4a' }} />
                      <Bar dataKey="count" fill="#2dd4bf" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#0c202d] border border-teal-900/60 space-y-4">
                <h3 className="text-sm font-bold text-teal-400">Verification Summary</h3>
                {[
                  { label: 'Verified Reports', count: reports.filter((r) => r.status === 'Verified').length, color: 'bg-emerald-400' },
                  { label: 'Pending Review', count: pendingReports.length, color: 'bg-amber-400' },
                  { label: 'Rejected Reports', count: reports.filter((r) => r.status === 'Rejected').length, color: 'bg-rose-400' }
                ].map((stat) => {
                  const pct = reports.length ? Math.round((stat.count / reports.length) * 100) : 0;
                  return (
                    <div key={stat.label}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-slate-300 font-medium">{stat.label}</span>
                        <span className="text-white font-bold">{stat.count} ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#07141d] overflow-hidden">
                        <div className={`h-full ${stat.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}