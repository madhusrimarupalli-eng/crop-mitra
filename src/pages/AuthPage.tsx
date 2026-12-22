import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  MapPin,
  Tractor,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  Sparkles,
  CheckCircle2,
  Database,
  ArrowLeft,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [farmName, setFarmName] = useState('');
  const [locationText, setLocationText] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { signIn, signUp, signInDemo, isSupabaseReady } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string })?.from || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'register' && fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signIn(email.trim(), password);
        showToast('Welcome back!', 'Your farmer dashboard is ready.');
      } else {
        await signUp({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          farmName: farmName.trim(),
          location: locationText.trim(),
        });
        showToast(
          'Account created',
          isSupabaseReady
            ? 'Check your email if confirmation is enabled, or continue to your dashboard.'
            : 'Created in Local Demo Mode — ready to explore!'
        );
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setSubmitting(true);
    try {
      await signInDemo();
      showToast('Demo Workspace Activated', 'Signed in as Ramesh Patil (Local Demo Mode).', 'info');
      navigate(redirectTo, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-white">
      {/* Left visual panel */}
      <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-12 text-white overflow-hidden">
        <img
          src="/images/aerial-farmland.jpg"
          alt="Aerial view of irrigated green crop rows"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/90 via-emerald-900/75 to-green-900/65" />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/">
            <BrandLogo dark showTagline />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-xs font-semibold text-emerald-100">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            AgriPredict AI Platform
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-tight">
            Smarter decisions from seed to harvest.
          </h1>
          <p className="text-emerald-50/90 text-sm leading-relaxed">
            Log in to track soil nutrients, compare yield forecasts, plan balanced fertilization,
            and stay ahead of shifting farm weather.
          </p>
          <div className="space-y-2.5 text-sm text-emerald-50">
            {[
              'Interactive crop yield graphs & benchmarks',
              'Top-3 crop recommendations with clear reasons',
              'Fertilizer dosages tailored to your field size',
              'Full prediction history stored with Supabase',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-emerald-100/70">
          Smart Farming, Better Harvest, Brighter Future.
        </p>
      </div>

      {/* Right form panel */}
      <div className="lg:col-span-6 flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16 agri-mesh-bg">
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <Link to="/">
              <BrandLogo />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Link>
          </div>

          <Link
            to="/"
            className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 mb-6 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>

          <div className="mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {mode === 'login' ? 'Welcome back, Farmer' : 'Create your account'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              {mode === 'login'
                ? 'Sign in to access your dashboard and saved field predictions.'
                : 'Start tracking yield predictions and crop recommendations for free.'}
            </p>
          </div>

          {/* Auth backend status indicator */}
          <div
            className={`mb-5 flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
              isSupabaseReady
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            <Database className="w-4 h-4 shrink-0" />
            <span>
              {isSupabaseReady
                ? 'Connected to live Supabase Authentication & Database.'
                : 'Supabase keys not set yet — running in Local Demo Mode (works offline in browser).'}
            </span>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition-all ${
                mode === 'register'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Register
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="agri-label">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Ramesh Patil"
                    className="agri-input pl-10"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="agri-label">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="farmer@example.com"
                  className="agri-input pl-10"
                />
              </div>
            </div>

            <div>
              <label className="agri-label">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="agri-input pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="agri-label">Farm Name (optional)</label>
                  <div className="relative">
                    <Tractor className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      placeholder="Green Valley Farms"
                      className="agri-input pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="agri-label">Location (optional)</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={locationText}
                      onChange={(e) => setLocationText(e.target.value)}
                      placeholder="Pune, India"
                      className="agri-input pl-10"
                    />
                  </div>
                </div>
              </div>
            )}

            <button type="submit" disabled={submitting} className="agri-btn-primary w-full py-3 mt-2">
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {mode === 'login' ? 'Signing In...' : 'Creating Account...'}
                </>
              ) : (
                <>
                  {mode === 'login' ? 'Sign In to Dashboard' : 'Create Farmer Account'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-[#f7fbf8] px-3 text-slate-400 font-medium">OR</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={submitting}
            className="agri-btn-secondary w-full py-3"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            Continue with Demo Farmer Account
          </button>

          <p className="mt-5 text-center text-xs text-slate-500">
            {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
            <button
              type="button"
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="font-semibold text-emerald-700 hover:underline"
            >
              {mode === 'login' ? 'Register here' : 'Sign in instead'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
