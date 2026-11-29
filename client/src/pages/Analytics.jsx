import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api';

export default function Analytics() {
  const [summary, setSummary] = useState([]);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api.get('/reports/analytics/summary').then((res) => setSummary(res.data.byType));
    api.get('/social/feed').then((res) => setPosts(res.data));
  }, []);

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700">
        <h2 className="text-xl font-bold text-cyan-400 mb-4">Hazards by Category</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary}>
              <XAxis dataKey="_id" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none' }} />
              <Bar dataKey="count" fill="#00b4d8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 space-y-3 max-h-[420px] overflow-y-auto">
        <h2 className="text-xl font-bold text-cyan-400 mb-2">Live Analyzed Social Feed</h2>
        {posts.map((p) => (
          <div key={p._id} className="p-4 rounded-xl bg-slate-900/90 border border-slate-700">
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>{p.platform} • {p.author} ({p.locationTag})</span>
              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">{p.sentimentLabel}</span>
            </div>
            <p className="text-sm text-slate-200">{p.text}</p>
            <span className="inline-block mt-2 text-xs text-cyan-400 font-semibold">Detected: {p.detectedHazard}</span>
          </div>
        ))}
      </div>
    </div>
  );
}