import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  TrendingUp,
  Sprout,
  FlaskConical,
  CloudSun,
  History,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Menu,
  X,
  Leaf,
  BarChart3,
  Cpu,
  Droplets,
  ThermometerSun,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: TrendingUp,
    title: 'Crop Yield Prediction',
    description:
      'Enter soil type, NPK levels, climate, pH, and crop name to estimate expected harvest yield with interactive benchmark and growth charts.',
    to: '/yield-prediction',
    accent: 'from-emerald-500 to-green-600',
  },
  {
    icon: Sprout,
    title: 'Top-3 Crop Recommendation',
    description:
      'Analyze soil nutrients, rainfall, temperature, and pH to receive the 3 most suitable crops with clear agronomic reasoning.',
    to: '/crop-recommendation',
    accent: 'from-green-500 to-teal-600',
  },
  {
    icon: FlaskConical,
    title: 'Fertilizer Recommendation',
    description:
      'Spot NPK deficits and soil pH imbalances instantly, paired with tailored fertilizer dosages, timing, and organic alternatives.',
    to: '/fertilizer-recommendation',
    accent: 'from-lime-600 to-emerald-600',
  },
  {
    icon: CloudSun,
    title: 'Weather Advisory',
    description:
      'View 7-day forecasts and receive smart farming suggestions for irrigation, spraying windows, fungal risk, and harvest timing.',
    to: '/weather-advisory',
    accent: 'from-sky-500 to-emerald-600',
  },
  {
    icon: History,
    title: 'Prediction History',
    description:
      'Save every field assessment automatically to Supabase (or local demo mode), filter past runs, inspect details, and export CSV reports.',
    to: '/history',
    accent: 'from-emerald-600 to-green-800',
  },
  {
    icon: Cpu,
    title: 'ML-Ready Architecture',
    description:
      'Structured TypeScript service layer ready for live FastAPI / scikit-learn / XGBoost models — clearly labeled as Demo Simulation until connected.',
    to: '/profile',
    accent: 'from-amber-500 to-emerald-600',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Enter Soil & Climate Data',
    desc: 'Provide NPK values, pH, soil type, rainfall, temperature, and field area in an intuitive slider-guided form.',
  },
  {
    num: '02',
    title: 'Analyze with AgriPredict AI',
    desc: 'Our ML-ready service runs clearly labeled agronomic simulations today and connects straight to your live ML API tomorrow.',
  },
  {
    num: '03',
    title: 'Act & Track Every Season',
    desc: 'Review visual charts, fertilizer plans, and weather advisories — then save every record to your farmer dashboard.',
  },
];

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-emerald-700 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-emerald-700 transition-colors">
              How It Works
            </a>
            <a href="#intelligence" className="hover:text-emerald-700 transition-colors">
              Smart Farming
            </a>
            <Link to="/weather-advisory" className="hover:text-emerald-700 transition-colors">
              Weather
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link to="/dashboard" className="agri-btn-primary">
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="text-sm font-semibold text-emerald-800 hover:text-emerald-600 px-3 py-2 transition-colors"
                >
                  Sign In
                </Link>
                <Link to="/auth?mode=register" className="agri-btn-primary">
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-xl border border-emerald-200 text-emerald-800"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle navigation"
          >
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileMenu && (
          <div className="md:hidden bg-white border-t border-emerald-100 px-4 py-4 space-y-3 shadow-lg">
            <a
              href="#features"
              onClick={() => setMobileMenu(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenu(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              How It Works
            </a>
            <Link
              to="/weather-advisory"
              onClick={() => setMobileMenu(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              Weather Advisory
            </Link>
            <div className="pt-2 flex flex-col gap-2">
              {user ? (
                <Link to="/dashboard" className="agri-btn-primary w-full">
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/auth" className="agri-btn-secondary w-full">
                    Sign In
                  </Link>
                  <Link to="/auth?mode=register" className="agri-btn-primary w-full">
                    Get Started Free
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient & photo */}
        <div className="absolute inset-0">
          <img
            src="/images/hero-farmland.jpg"
            alt="Lush green agricultural farmland at sunrise"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-900/80 to-emerald-900/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/70 via-transparent to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 text-white animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1.5 text-xs font-semibold text-emerald-100 mb-6">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                AI-Based Crop Yield Prediction & Recommendation
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                Smart Farming,{' '}
                <span className="text-emerald-300">Better Harvest</span>, Brighter Future.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-emerald-50/90 max-w-2xl leading-relaxed">
                Make confident seasonal decisions with crop yield projections, top-3 crop
                recommendations, tailored fertilizer plans, and real-time weather advisories —
                all in one clean workspace built for modern farmers.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={user ? '/dashboard' : '/auth?mode=register'}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3.5 text-sm font-bold text-emerald-950 shadow-lg shadow-emerald-950/30 transition-all hover:bg-emerald-300 hover:-translate-y-0.5"
                >
                  {user ? 'Go to Farmer Dashboard' : 'Start Farming Smarter'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/yield-prediction"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-md border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/25"
                >
                  Try Yield Predictor
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-emerald-100/90">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  12+ Major Crops
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  Live Weather API
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  Supabase Auth & History
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-300" />
                  Transparent Demo ML Labeling
                </span>
              </div>
            </div>

            {/* Floating Preview Telemetry Card */}
            <div className="lg:col-span-5 hidden lg:block animate-float-slow">
              <div className="rounded-3xl bg-white/95 backdrop-blur-xl p-6 shadow-2xl border border-white/60 text-slate-900">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Sample Field Snapshot
                    </p>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Wheat · Loamy Soil
                    </h3>
                  </div>
                  <span className="rounded-full bg-amber-100 border border-amber-200 px-2.5 py-1 text-[10px] font-bold text-amber-800">
                    DEMO PREVIEW
                  </span>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-100 p-4 mb-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium text-emerald-800">Estimated Yield</span>
                    <span className="text-xs font-bold text-emerald-700">+26.8% vs avg</span>
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-3xl font-extrabold text-emerald-900">
                      4.82
                    </span>
                    <span className="text-sm font-semibold text-emerald-700">t/ha</span>
                  </div>
                  <div className="mt-3 h-2 w-full rounded-full bg-emerald-200/70 overflow-hidden">
                    <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-emerald-500 to-green-600" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 mb-4">
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-center">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">N-P-K</p>
                    <p className="text-xs font-bold text-slate-800 mt-0.5">98-50-38</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-center">
                    <Droplets className="w-3.5 h-3.5 text-sky-500 mx-auto" />
                    <p className="text-xs font-bold text-slate-800 mt-0.5">95 mm</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-center">
                    <ThermometerSun className="w-3.5 h-3.5 text-amber-500 mx-auto" />
                    <p className="text-xs font-bold text-slate-800 mt-0.5">19°C</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-3">
                  <span className="flex items-center gap-1.5 font-medium text-emerald-700">
                    <Leaf className="w-3.5 h-3.5" />
                    Optimal Soil pH: 6.7
                  </span>
                  <span>Ready for ML API</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capability Stats Bar */}
      <section className="relative -mt-8 z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-2xl shadow-card border border-emerald-100 p-6">
          {[
            { value: '5+', label: 'Smart Farming Tools', sub: 'Yield, Crops, Soil & Weather' },
            { value: '12', label: 'Crop Profiles', sub: 'Cereals, Pulses, Oilseeds' },
            { value: '7-Day', label: 'Weather Advisory', sub: 'Open-Meteo live forecast' },
            { value: '100%', label: 'Transparent Mode', sub: 'Clear Demo vs Live ML labels' },
          ].map((stat) => (
            <div key={stat.label} className="text-center md:text-left md:border-r last:border-r-0 border-slate-100 md:pr-4">
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-700">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
                {stat.label}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">{stat.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-xs font-semibold text-emerald-700 mb-3">
            <BarChart3 className="w-3.5 h-3.5" />
            Complete Platform Suite
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Everything Farmers Need to Plan with Confidence
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            From pre-sowing crop selection to mid-season nutrient correction and harvest weather
            guidance — AgriPredict AI brings every workflow together.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, description, to, accent }) => (
            <Link
              key={title}
              to={to}
              className="agri-card-hover group p-6 flex flex-col justify-between"
            >
              <div>
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-white shadow-md shadow-emerald-600/15 mb-5`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{description}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                Open Tool
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Split Visual Section: Smart Farming */}
      <section id="intelligence" className="py-16 sm:py-20 bg-emerald-50/60 border-y border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="overflow-hidden rounded-3xl shadow-xl border-4 border-white">
                <img
                  src="/images/smart-farmer.jpg"
                  alt="Modern farmer analyzing crop data in green field"
                  className="w-full h-[360px] sm:h-[420px] object-cover"
                />
              </div>
              <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -right-4 bg-white rounded-2xl shadow-lg border border-emerald-100 px-4 py-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Sprout className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Honest AI Readiness</p>
                  <p className="text-[11px] text-slate-500">Demo labeled · Live API plug-in</p>
                </div>
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-emerald-200 px-3.5 py-1 text-xs font-semibold text-emerald-700 mb-4">
                Built for Real-World Agronomy
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                Data-Driven Soil & Crop Insights Without Guesswork
              </h2>
              <p className="mt-4 text-slate-600 leading-relaxed text-sm sm:text-base">
                Instead of showing misleading black-box numbers, AgriPredict AI breaks down every
                recommendation across NPK balance, soil pH, rainfall, temperature, and humidity —
                and explicitly tags results as Demo Simulation until your trained ML model is linked.
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  'Compare predicted yield against regional average and optimal potential',
                  'Visualize NPK deficits and fertilizer dosage scaled to your field area',
                  'Receive dynamic irrigation, spraying, and disease-risk weather alerts',
                  'Store and export complete seasonal history via Supabase Postgres',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/crop-recommendation" className="agri-btn-primary">
                  Try Crop Recommendation
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/fertilizer-recommendation" className="agri-btn-secondary">
                  Fertilizer Analyzer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            How AgriPredict AI Works
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            Three simple steps to transform field measurements into clear seasonal guidance.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-7">
          {STEPS.map((step) => (
            <div key={step.num} className="agri-card p-7 relative overflow-hidden">
              <span className="font-display text-5xl font-extrabold text-emerald-100 absolute top-4 right-5 select-none">
                {step.num}
              </span>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white font-display font-bold text-sm mb-5">
                {step.num}
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-600 p-8 sm:p-14 text-center text-white shadow-xl relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-amber-300/15 blur-3xl" />

          <div className="relative max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
              Ready to Grow Smarter This Season?
            </h2>
            <p className="mt-3 text-emerald-50/90 text-sm sm:text-base">
              Create your free farmer account or explore right away with our interactive demo
              workspace. No credit card required.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to={user ? '/dashboard' : '/auth?mode=register'}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-emerald-900 shadow-lg hover:bg-emerald-50 transition-colors"
              >
                {user ? 'Open Farmer Dashboard' : 'Create Free Account'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Explore Demo Workspace
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-emerald-950 text-emerald-100/80 pt-14 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-emerald-900">
            <div className="sm:col-span-2 lg:col-span-1">
              <BrandLogo dark showTagline />
              <p className="mt-4 text-xs text-emerald-200/70 leading-relaxed">
                Smart Farming, Better Harvest, Brighter Future. Built with React, TypeScript,
                Tailwind CSS, and Supabase with an ML-ready service architecture.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Core Tools
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/yield-prediction" className="hover:text-emerald-300 transition-colors">
                    Crop Yield Prediction
                  </Link>
                </li>
                <li>
                  <Link to="/crop-recommendation" className="hover:text-emerald-300 transition-colors">
                    Crop Recommendation
                  </Link>
                </li>
                <li>
                  <Link to="/fertilizer-recommendation" className="hover:text-emerald-300 transition-colors">
                    Fertilizer Recommendation
                  </Link>
                </li>
                <li>
                  <Link to="/weather-advisory" className="hover:text-emerald-300 transition-colors">
                    Weather Advisory
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Account
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/dashboard" className="hover:text-emerald-300 transition-colors">
                    Farmer Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/history" className="hover:text-emerald-300 transition-colors">
                    Prediction History
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="hover:text-emerald-300 transition-colors">
                    Profile & Settings
                  </Link>
                </li>
                <li>
                  <Link to="/auth" className="hover:text-emerald-300 transition-colors">
                    Login / Register
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Transparency
              </h4>
              <p className="text-xs text-emerald-200/70 leading-relaxed">
                Predictions displayed without a connected <code className="text-emerald-300">VITE_ML_API_URL</code> backend are clearly labeled as Demo Simulation results based on agronomic reference ranges.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-200/60">
            <p>© {new Date().getFullYear()} AgriPredict AI. All rights reserved.</p>
            <p>Smart Farming, Better Harvest, Brighter Future.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
