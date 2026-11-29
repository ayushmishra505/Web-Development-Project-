import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Radio, ShieldCheck, Activity, MapPin, ArrowRight, Waves, AlertTriangle, MessageSquareWarning
} from 'lucide-react';
import api from '../api';

const FEATURES = [
  {
    icon: Radio,
    title: 'Community Reporting',
    desc: 'Citizens submit GPS-tagged ocean hazard alerts with severity levels and media in seconds.'
  },
  {
    icon: ShieldCheck,
    title: 'Instant Verification',
    desc: 'Authorities cross-check crowdsourced reports on a live coastal map to issue rapid warnings.'
  },
  {
    icon: Activity,
    title: 'Social Intelligence',
    desc: 'Automated keyword detection and sentiment analysis surface emerging coastal hotspots.'
  }
];

const THREATS = [
  {
    title: 'Oil Spills',
    tag: 'Man-made',
    desc: 'Detect slicks and tar balls early to protect marine ecosystems.',
    img: 'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Plastic Pollution',
    tag: 'Man-made',
    desc: 'Track marine debris wash-ups and coastal waste hotspots.',
    img: 'https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Storm Surges',
    tag: 'Natural',
    desc: 'Monitor unusual tides, rip currents, and extreme wave activity.',
    img: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Coastal Flooding',
    tag: 'Natural',
    desc: 'Alert shoreline communities before high-tide inundation strikes.',
    img: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80'
  }
];

const severityBadge = {
  Low: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  High: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Critical: 'bg-red-500/20 text-red-300 border-red-500/40'
};

export default function Home() {
  const [reports, setReports] = useState([]);
  const [socialCount, setSocialCount] = useState(0);

  useEffect(() => {
    api.get('/reports')
      .then((res) => setReports(res.data))
      .catch(() => setReports([]));

    api.get('/social/feed')
      .then((res) => setSocialCount(res.data.length))
      .catch(() => setSocialCount(0));
  }, []);

  const verifiedCount = reports.filter((r) => r.status === 'Verified').length;
  const latestReports = reports.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#07141d] text-slate-100">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-teal-950/80">
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1920&q=80')"
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07141d] via-[#07141d]/85 to-[#07141d]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07141d] via-transparent to-[#07141d]/50" />

        <div className="relative max-w-6xl mx-auto px-6 pt-24 pb-20 sm:pt-32 sm:pb-24">
          {/* Live Status Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-400/10 border border-teal-400/30 text-teal-300 text-xs font-semibold tracking-wide mb-6 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            Live Coastal Hazard Intelligence Network
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] max-w-2xl">
            The Ocean Is <br />
            Our <span className="text-teal-400">Future.</span>
          </h1>

          <p className="mt-5 text-sm sm:text-base text-slate-300 max-w-lg leading-relaxed">
            Combine real-time citizen reports and social media analytics to identify,
            visualize, and respond to ocean-related hazards before they escalate.
          </p>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#07141d] font-bold text-sm shadow-lg shadow-teal-500/25 transition"
            >
              Report a Hazard <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/map"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-slate-600/70 text-white font-semibold text-sm backdrop-blur-sm transition"
            >
              Explore Live Map
            </Link>
          </div>

          {/* Live Glassmorphism Stats Bar */}
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
            <div className="p-4 rounded-xl bg-[#0c202d]/75 backdrop-blur-md border border-teal-900/70 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-teal-400/15 flex items-center justify-center">
                <Waves className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-white">{reports.length}</p>
                <p className="text-xs text-slate-400">Citizen Reports</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0c202d]/75 backdrop-blur-md border border-teal-900/70 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-emerald-400/15 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-white">{verifiedCount}</p>
                <p className="text-xs text-slate-400">Verified Alerts</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0c202d]/75 backdrop-blur-md border border-teal-900/70 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-sky-400/15 flex items-center justify-center">
                <MessageSquareWarning className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-white">{socialCount}</p>
                <p className="text-xs text-slate-400">Social Hotspots</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Smarter Way Section (3 Cards) */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-teal-400 font-semibold mb-2">
              How It Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug">
              A smarter way to <br />
              <span className="text-teal-400">protect our oceans.</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed">
            Built for coastal guardians, authorities, and analysts to turn crowdsourced observations and social signals into actionable alerts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="group p-6 rounded-2xl bg-[#0c202d] border border-teal-900/60 hover:border-teal-400/50 hover:-translate-y-1 transition duration-300 shadow-lg"
              >
                <div className="w-11 h-11 rounded-xl bg-teal-400/10 border border-teal-400/20 flex items-center justify-center mb-5 group-hover:bg-teal-400/20 transition">
                  <Icon className="w-5 h-5 text-teal-400" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Threats Showcase (4 Image Cards) */}
      <section className="bg-[#0a1a25] border-y border-teal-950/80 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-400 font-semibold mb-2">
            Monitored Hazards
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold mb-10">
            Our oceans face <span className="text-teal-400">real threats.</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {THREATS.map((t) => (
              <div
                key={t.title}
                className="group relative h-60 rounded-2xl overflow-hidden border border-teal-900/60 shadow-xl"
              >
                <img
                  src={t.img}
                  alt={t.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07141d] via-[#07141d]/55 to-transparent" />
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#07141d]/70 backdrop-blur-sm border border-teal-400/30 text-[10px] font-semibold text-teal-300 uppercase tracking-wider">
                  {t.tag}
                </span>
                <div className="absolute bottom-0 p-5">
                  <h3 className="text-base font-bold text-white">{t.title}</h3>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Latest Reports (Live from MongoDB) */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-teal-400 font-semibold mb-2">
              Live Feed
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Latest <span className="text-teal-400">reports.</span>
            </h2>
          </div>
          <Link to="/map" className="text-xs font-semibold text-teal-400 hover:underline">
            View all on map →
          </Link>
        </div>

        {latestReports.length === 0 ? (
          <div className="rounded-2xl bg-[#0c202d] border border-teal-900/60 py-16 px-6 text-center">
            <AlertTriangle className="w-8 h-8 text-teal-400/70 mx-auto mb-3" />
            <p className="text-sm text-slate-200 font-semibold">New reports will appear here.</p>
            <p className="text-xs text-slate-400 mt-1 mb-6">
              Be the first coastal guardian to log an ocean hazard in your area.
            </p>
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#07141d] font-bold text-xs transition"
            >
              Submit Report <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {latestReports.map((r) => (
              <div
                key={r._id}
                className="p-5 rounded-2xl bg-[#0c202d] border border-teal-900/60 hover:border-teal-500/50 transition flex flex-col justify-between shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="text-teal-400 font-semibold">{r.hazardType}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                        severityBadge[r.severity] || 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {r.severity}
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-sm">{r.title}</h3>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {r.description}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-teal-950 flex items-center justify-between text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-400" />
                    {r.location?.coordinates?.[1]?.toFixed(2)}, {r.location?.coordinates?.[0]?.toFixed(2)}
                  </span>
                  <span className="font-medium text-slate-300">{r.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Bottom CTA & Footer */}
      <footer className="relative overflow-hidden border-t border-teal-950/80 py-16 text-center px-6 bg-[#050f16]">
        <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-teal-500/10 blur-[100px] rounded-full" />
        <div className="relative max-w-xl mx-auto">
          <h3 className="text-2xl sm:text-3xl font-extrabold">
            The future of our oceans <span className="text-teal-400">starts with you.</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 mt-3 mb-7">
            Join coastal guardians, authorities, and analysts monitoring shoreline safety in real time.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              to="/signup"
              className="px-6 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#07141d] font-bold text-xs sm:text-sm transition"
            >
              Become a Guardian
            </Link>
            <Link
              to="/analytics"
              className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-slate-700 text-white font-semibold text-xs sm:text-sm transition"
            >
              View Social Analytics
            </Link>
          </div>
          <p className="text-[11px] text-slate-600 mt-10">
            OceanWatch • Integrated Crowdsourced Ocean Hazard Reporting & Social Media Analytics
          </p>
        </div>
      </footer>
    </div>
  );
}