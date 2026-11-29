import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User, Shield, BarChart2, Mail, Lock, Eye, EyeOff, CheckCircle2, ChevronRight
} from 'lucide-react';
import api from '../api';

const ACCOUNT_TYPES = [
  {
    id: 'citizen',
    label: 'Community Guardian',
    heading: 'Create Guardian Account',
    desc: 'Report hazards and earn points',
    icon: User
  },
  {
    id: 'official',
    label: 'Authority',
    heading: 'Create Authority Account',
    desc: 'Verify reports and manage alerts',
    icon: Shield
  },
  {
    id: 'analyst',
    label: 'Analyst',
    heading: 'Create Analyst Account',
    desc: 'Analyze data and generate insights',
    icon: BarChart2
  }
];

export default function Signup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('citizen');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [otp, setOtp] = useState(['', '', '', '']);
  const [demoOtp, setDemoOtp] = useState('');
  const [timeLeft, setTimeLeft] = useState(300);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (step !== 3 || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [step, timeLeft]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const selectedAccount = ACCOUNT_TYPES.find((a) => a.id === role);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }

    try {
      setLoading(true);
      const res = await api.post('/auth/send-otp', { email: form.email });
      setDemoOtp(res.data.demoOtp || '');
      setTimeLeft(300);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const updated = [...otp];
    updated[index] = value;
    setOtp(updated);
    if (value && index < 3) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyAndCreate = async (e) => {
    e.preventDefault();
    setError('');
    const code = otp.join('');
    if (code.length < 4) return setError('Please enter all 4 digits.');

    try {
      setLoading(true);
      const res = await api.post('/auth/verify-register', {
        name: form.name,
        email: form.email,
        password: form.password,
        role,
        otp: code
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/report');
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-61px)] flex flex-col items-center justify-center bg-[#07141d] text-slate-100 px-4 py-12 relative overflow-hidden">
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-teal-500/10 blur-[120px] rounded-full" />

      {/* STEP 1: Choose Account Type */}
      {step === 1 && (
        <div className="relative w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-extrabold text-white">
              Join <span className="text-teal-400">OceanWatch</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">Choose your account type</p>
          </div>

          <div className="bg-[#0c202d]/90 backdrop-blur-md rounded-2xl shadow-2xl border border-teal-900/60 p-7 space-y-3.5">
            {ACCOUNT_TYPES.map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition ${
                    active
                      ? 'bg-teal-400/15 border-teal-400 ring-1 ring-teal-400'
                      : 'bg-[#07141d]/70 border-teal-900/60 hover:border-teal-700'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-teal-400' : 'text-slate-400'}`} />
                  <div>
                    <p className="font-semibold text-sm text-white">{item.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full mt-4 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#07141d] font-bold text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-teal-500/20 transition"
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>

            <p className="pt-2 text-center text-xs text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-teal-400 hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      )}

      {/* STEP 2: Account Details + Send OTP */}
      {step === 2 && (
        <div className="relative w-full max-w-md bg-[#0c202d]/90 backdrop-blur-md rounded-2xl shadow-2xl border border-teal-900/60 p-8">
          <h2 className="text-2xl font-bold text-white mb-6">{selectedAccount.heading}</h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-teal-400/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#07141d] border border-teal-900/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-teal-400/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#07141d] border border-teal-900/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-teal-400/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#07141d] border border-teal-900/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-teal-400/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#07141d] border border-teal-900/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-300"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#07141d] font-bold text-sm shadow-lg shadow-teal-500/20 transition disabled:opacity-60"
            >
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-full mt-4 text-xs text-slate-400 hover:text-teal-300 transition"
          >
            ← Back to account type
          </button>
        </div>
      )}

      {/* STEP 3: Verify 4-Digit Email OTP */}
      {step === 3 && (
        <div className="relative w-full max-w-md bg-[#0c202d]/90 backdrop-blur-md rounded-2xl shadow-2xl border border-teal-900/60 p-8 text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle2 className="w-12 h-12 text-teal-400" strokeWidth={2.2} />
          </div>

          <h2 className="text-2xl font-bold text-white">Verify Your Email</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            Enter the 4-digit code sent to <br />
            <span className="font-medium text-teal-300">{form.email}</span>
          </p>

          {demoOtp && (
            <div className="mt-3 inline-block px-3.5 py-1 rounded-full bg-teal-400/15 border border-teal-400/30 text-teal-300 text-xs font-medium">
              Demo OTP: <span className="font-bold tracking-widest text-white">{demoOtp}</span>
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleVerifyAndCreate} className="mt-6">
            <div className="flex justify-center gap-3">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (otpRefs.current[idx] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className="w-12 h-14 text-center text-xl font-bold rounded-xl bg-[#07141d] border-2 border-teal-900/80 text-white focus:border-teal-400 focus:outline-none transition"
                />
              ))}
            </div>

            <p className="mt-4 text-xs text-slate-400">
              Time left:{' '}
              <span className="font-semibold text-teal-400">{formatTime(timeLeft)}</span>
            </p>

            <button
              type="submit"
              disabled={loading || timeLeft <= 0}
              className="w-full mt-5 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#07141d] font-bold text-sm shadow-lg shadow-teal-500/20 transition disabled:opacity-60"
            >
              {loading ? 'Verifying...' : 'Create Account'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}