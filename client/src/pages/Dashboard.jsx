import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { AlertTriangle, Waves, MessageSquareWarning, ShieldCheck } from 'lucide-react';
import api from '../api';

const severityColor = { Low: '#22c55e', Medium: '#f59e0b', High: '#f97316', Critical: '#ef4444' };

export default function Dashboard() {
  const [reports, setReports] = useState([]);
  const [socialPosts, setSocialPosts] = useState([]);
  const [showSocial, setShowSocial] = useState(true);

  useEffect(() => {
    api.get('/reports').then((res) => setReports(res.data));
    api.get('/social/feed').then((res) => setSocialPosts(res.data));
  }, []);

  const verifiedCount = reports.filter((r) => r.status === 'Verified').length;

  return (
    <div className="p-6 space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-800/80 border border-cyan-500/30 p-4 rounded-xl flex items-center gap-4">
          <Waves className="text-cyan-400 w-8 h-8" />
          <div><p className="text-slate-400 text-sm">Citizen Reports</p><p className="text-2xl font-bold">{reports.length}</p></div>
        </div>
        <div className="bg-slate-800/80 border border-emerald-500/30 p-4 rounded-xl flex items-center gap-4">
          <ShieldCheck className="text-emerald-400 w-8 h-8" />
          <div><p className="text-slate-400 text-sm">Verified Alerts</p><p className="text-2xl font-bold">{verifiedCount}</p></div>
        </div>
        <div className="bg-slate-800/80 border border-amber-500/30 p-4 rounded-xl flex items-center gap-4">
          <MessageSquareWarning className="text-amber-400 w-8 h-8" />
          <div><p className="text-slate-400 text-sm">Social Mentions</p><p className="text-2xl font-bold">{socialPosts.length}</p></div>
        </div>
        <div className="bg-slate-800/80 border border-rose-500/30 p-4 rounded-xl flex items-center gap-4">
          <AlertTriangle className="text-rose-400 w-8 h-8" />
          <div>
            <p className="text-slate-400 text-sm">Social Layer</p>
            <button onClick={() => setShowSocial(!showSocial)} className="mt-1 px-3 py-1 text-xs rounded bg-cyan-600 hover:bg-cyan-500">
              {showSocial ? 'Showing Hotspots' : 'Hidden'}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Coastal Map */}
      <div className="h-[520px] rounded-2xl overflow-hidden border border-slate-700 shadow-xl">
        <MapContainer center={[15.0, 79.0]} zoom={5} className="h-full w-full">
          <TileLayer
  url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
  attribution="&copy; OpenStreetMap contributors"
/>

          {reports.map((r) => (
            <CircleMarker
              key={r._id}
              center={[r.location.coordinates[1], r.location.coordinates[0]]}
              radius={10}
              pathOptions={{ color: severityColor[r.severity], fillOpacity: 0.7 }}
            >
              <Popup>
                <div className="text-slate-900">
                  <h3 className="font-bold">{r.title}</h3>
                  <p className="text-xs font-semibold text-blue-700">{r.hazardType} • {r.severity}</p>
                  <p className="text-xs mt-1">{r.description}</p>
                  <span className="inline-block mt-2 px-2 py-0.5 text-xs bg-slate-200 rounded">{r.status}</span>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {showSocial && socialPosts.map((p) => (
            p.coordinates?.length === 2 && (
              <CircleMarker
                key={p._id}
                center={[p.coordinates[1], p.coordinates[0]]}
                radius={7}
                pathOptions={{ color: '#38bdf8', fillOpacity: 0.5, dashArray: '4' }}
              >
                <Popup>
                  <div className="text-slate-900">
                    <p className="text-xs font-bold">{p.platform} • {p.author}</p>
                    <p className="text-xs my-1">"{p.text}"</p>
                    <p className="text-xs font-semibold text-rose-600">{p.detectedHazard} ({p.sentimentLabel})</p>
                  </div>
                </Popup>
              </CircleMarker>
            )
          ))}
        </MapContainer>
      </div>
    </div>
  );
}