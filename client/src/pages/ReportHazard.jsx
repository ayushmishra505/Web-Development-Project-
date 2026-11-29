import { useState, useEffect } from 'react';
import {
  Waves, Wind, Droplets, Trash2, Factory, Ship,
  MapPin, RefreshCw, Upload, AlertTriangle, CheckCircle2, ShieldAlert
} from 'lucide-react';
import api from '../api';

const HAZARD_OPTIONS = {
  'Natural Hazard': [
    { label: 'Unusual Tides', icon: Waves, color: 'text-sky-400' },
    { label: 'Flooding', icon: Waves, color: 'text-blue-400' },
    { label: 'Coastal Damage', icon: Wind, color: 'text-orange-400' },
    { label: 'Tsunami', icon: Waves, color: 'text-rose-400' },
    { label: 'Swell Surges', icon: Waves, color: 'text-indigo-400' },
    { label: 'High Waves', icon: Waves, color: 'text-cyan-400' }
  ],
  'Man-made Hazard': [
    { label: 'Oil Spill', icon: Droplets, color: 'text-amber-400' },
    { label: 'Marine Debris', icon: Trash2, color: 'text-yellow-400' },
    { label: 'Chemical Discharge', icon: Factory, color: 'text-purple-400' },
    { label: 'Vessel Accident', icon: Ship, color: 'text-rose-400' },
    { label: 'Plastic Washup', icon: Trash2, color: 'text-orange-400' },
    { label: 'Industrial Runoff', icon: Droplets, color: 'text-emerald-400' }
  ]
};

const SEVERITY_LEVELS = [
  {
    id: 'Low',
    desc: 'Minor concern, no immediate danger',
    style: 'bg-[#07141d]/70 border-teal-900/60 text-slate-300 hover:border-emerald-500/50',
    active: 'bg-emerald-500/15 border-emerald-400 ring-1 ring-emerald-400 text-emerald-200'
  },
  {
    id: 'Medium',
    desc: 'Moderate risk, requires attention',
    style: 'bg-[#07141d]/70 border-teal-900/60 text-slate-300 hover:border-amber-500/50',
    active: 'bg-amber-500/15 border-amber-400 ring-1 ring-amber-400 text-amber-200'
  },
  {
    id: 'High',
    desc: 'Serious danger, immediate action needed',
    style: 'bg-[#07141d]/70 border-teal-900/60 text-slate-300 hover:border-rose-500/50',
    active: 'bg-rose-500/15 border-rose-400 ring-1 ring-rose-400 text-rose-200'
  }
];

export default function ReportHazard() {
  const [category, setCategory] = useState('Natural Hazard');
  const [hazardType, setHazardType] = useState('');
  const [severity, setSeverity] = useState('');
  const [description, setDescription] = useState('');
  const [coords, setCoords] = useState({ lat: '19.0760', lng: '72.8777' });
  const [locStatus, setLocStatus] = useState('Acquiring location...');
  const [fileName, setFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const acquireLocation = () => {
    setLocStatus('Acquiring location...');
    if (!navigator.geolocation) {
      setLocStatus('Geolocation not supported. Using default coastal coordinates.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        setCoords({ lat, lng });
        setLocStatus(`Location Acquired: ${lat}, ${lng}`);
      },
      () => {
        setLocStatus(`Default Location: ${coords.lat}, ${coords.lng}`);
      }
    );
  };

  useEffect(() => {
    acquireLocation();
  }, []);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setHazardType('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setFileName(file.name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!hazardType || !severity || !description.trim()) {
      return setErrorMsg('Please select a hazard type, severity level, and enter a description.');
    }

    try {
      setSubmitting(true);
      await api.post('/reports', {
        title: `${hazardType} (${severity})`,
        category,
        hazardType,
        severity,
        description,
        lat: coords.lat,
        lng: coords.lng
      });
      setSuccessMsg('Hazard report submitted successfully! It is now visible on the Live Map.');
      setHazardType('');
      setSeverity('');
      setDescription('');
      setFileName('');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit report. Make sure you are logged in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-61px)] bg-[#07141d] text-slate-100 py-12 px-4 relative overflow-hidden">
      {/* Subtle Ocean Glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-teal-500/10 blur-[120px] rounded-full" />

      <div className="relative max-w-3xl mx-auto">
        {/* Page Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-400/10 border border-teal-400/30 text-teal-300 text-xs font-semibold tracking-wider uppercase mb-3">
            <ShieldAlert className="w-3.5 h-3.5" /> Citizen Hazard Dispatch
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Report an Ocean <span className="text-teal-400">Hazard.</span>
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Your geotagged report helps coastal authorities and communities respond faster.
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#0c202d]/90 backdrop-blur-md rounded-2xl shadow-2xl border border-teal-900/60 p-6 sm:p-8 space-y-8"
        >
          {successMsg && (
            <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-sm font-medium">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-sm font-medium">
              {errorMsg}
            </div>
          )}

          {/* 1. Select Hazard Category */}
          <div>
            <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-teal-400/20 text-teal-300 text-xs font-bold flex items-center justify-center">
                1
              </span>
              Select Hazard Category
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'Natural Hazard', desc: 'Tides, storm surges, tsunamis, coastal flooding' },
                { id: 'Man-made Hazard', desc: 'Oil spills, marine debris, chemical runoff' }
              ].map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`p-4 rounded-xl border text-left transition ${
                      active
                        ? 'bg-teal-400/15 border-teal-400 ring-1 ring-teal-400'
                        : 'bg-[#07141d]/70 border-teal-900/60 hover:border-teal-700'
                    }`}
                  >
                    <p className="font-semibold text-sm text-white">{cat.id}</p>
                    <p className="text-xs text-slate-400 mt-1">{cat.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. What type of hazard is it? */}
          <div>
            <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-teal-400/20 text-teal-300 text-xs font-bold flex items-center justify-center">
                2
              </span>
              What type of hazard is it?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {HAZARD_OPTIONS[category].map((item) => {
                const Icon = item.icon;
                const active = hazardType === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setHazardType(item.label)}
                    className={`flex items-center gap-3 p-4 rounded-xl border text-left transition ${
                      active
                        ? 'bg-teal-400/15 border-teal-400 ring-1 ring-teal-400'
                        : 'bg-[#07141d]/70 border-teal-900/60 hover:border-teal-700'
                    }`}
                  >
                    <Icon className={`w-5 h-5 shrink-0 ${item.color}`} />
                    <span className="text-sm font-medium text-slate-100">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Severity Level */}
          {hazardType && (
            <div>
              <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-teal-400/20 text-teal-300 text-xs font-bold flex items-center justify-center">
                  3
                </span>
                Severity Level
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {SEVERITY_LEVELS.map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setSeverity(lvl.id)}
                    className={`p-5 rounded-xl border text-center transition ${
                      severity === lvl.id ? lvl.active : lvl.style
                    }`}
                  >
                    <p className="font-bold text-sm">{lvl.id}</p>
                    <p className="text-xs mt-1.5 opacity-80">{lvl.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 4. Provide Details */}
          {hazardType && (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-white flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-teal-400/20 text-teal-300 text-xs font-bold flex items-center justify-center">
                  4
                </span>
                Provide Details
              </h2>

              {/* Location */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">GPS Coordinates</label>
                <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-teal-400/10 border border-teal-500/30 text-teal-200 text-xs font-medium">
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-teal-400 shrink-0" />
                    {locStatus}
                  </span>
                  <button
                    type="button"
                    onClick={acquireLocation}
                    className="inline-flex items-center gap-1 text-teal-300 hover:text-white transition shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh
                  </button>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">
                  Description <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe wave height, water color, affected shoreline, or visible risks..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-[#07141d] border border-teal-900/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400"
                />
              </div>

              {/* Upload photo or video */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">
                  Upload photo or video (optional)
                </label>
                <label className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-teal-900/80 hover:border-teal-400/70 bg-[#07141d]/60 cursor-pointer transition">
                  <Upload className="w-7 h-7 text-teal-400 mb-2" />
                  <span className="text-sm text-slate-300">
                    {fileName ? `Selected: ${fileName}` : 'Drop files here or click to browse'}
                  </span>
                  <span className="text-xs text-slate-500 mt-1">PNG, JPG, or MP4</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#07141d] font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 transition disabled:opacity-60"
          >
            <AlertTriangle className="w-4 h-4" />
            {submitting ? 'Submitting Report...' : 'Submit Hazard Report'}
          </button>
        </form>
      </div>
    </div>
  );
}