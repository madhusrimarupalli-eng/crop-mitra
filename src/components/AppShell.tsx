import React, { useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  Sprout,
  FlaskConical,
  CloudSun,
  History,
  User,
  Menu,
  X,
  LogOut,
  Home,
  Database,
  ChevronRight,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import { isLiveMLConfigured } from '../services/mlApi';
import { useToast } from '../context/ToastContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/yield-prediction', label: 'Yield Prediction', icon: TrendingUp },
  { to: '/crop-recommendation', label: 'Crop Advisor', icon: Sprout },
  { to: '/fertilizer-recommendation', label: 'Fertilizer Plan', icon: FlaskConical },
  { to: '/weather-advisory', label: 'Weather Advisory', icon: CloudSun },
  { to: '/history', label: 'Prediction History', icon: History },
  { to: '/profile', label: 'Farm Profile', icon: User },
];

export const AppShell: React.FC<{
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, headerAction, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, profile, signOut, isSupabaseReady } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const initials = (profile?.full_name || user?.name || 'F')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    await signOut();
    showToast('Signed out', 'Come back anytime to monitor your farm.', 'info');
    navigate('/');
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-white border-r border-emerald-100">
      <div>
        {/* Brand */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-emerald-50">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <BrandLogo showTagline />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="px-3 py-5">
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Farm Workspace
          </p>
          <nav className="space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const isActive = location.pathname === to;
              return (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-sm shadow-emerald-600/20'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`w-[18px] h-[18px] ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 group-hover:text-emerald-600'
                      }`}
                    />
                    {label}
                  </span>
                  {isActive && <ChevronRight className="w-4 h-4 text-emerald-100" />}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <Link
              to="/"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
            >
              <Home className="w-[18px] h-[18px] text-slate-400" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom status + user */}
      <div className="p-3 border-t border-emerald-50 space-y-2.5">
        <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-900">
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            System Status
          </div>
          <div className="mt-1.5 space-y-1 text-[11px] text-slate-600">
            <div className="flex items-center justify-between">
              <span>Auth & DB</span>
              <span
                className={`font-semibold ${
                  isSupabaseReady && !user?.isDemo ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {isSupabaseReady && !user?.isDemo ? 'Supabase Live' : 'Local Demo'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>ML Engine</span>
              <span
                className={`font-semibold ${
                  isLiveMLConfigured ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {isLiveMLConfigured ? 'Live API' : 'Demo Sim'}
              </span>
            </div>
          </div>
        </div>

        {user ? (
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        ) : (
          <Link
            to="/auth"
            onClick={() => setSidebarOpen(false)}
            className="agri-btn-primary w-full py-2 text-xs"
          >
            Sign In to Save History
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6faf7] agri-mesh-bg flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] h-full shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 h-16 bg-white/85 backdrop-blur-md border-b border-emerald-100/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-white p-2 text-emerald-800 hover:bg-emerald-50"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-slate-500 truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {headerAction}
            {!isLiveMLConfigured && (
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-semibold text-amber-800">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Demo ML Mode
              </span>
            )}
            {user ? (
              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-full border border-emerald-100 bg-white py-1 pl-1 pr-3 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-green-700 text-xs font-bold text-white shadow-sm">
                  {initials}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-slate-700 max-w-[110px] truncate">
                  {profile?.full_name || user?.name || 'Farmer'}
                </span>
              </Link>
            ) : (
              <Link to="/auth" className="agri-btn-primary py-2 px-4 text-xs">
                Sign In
              </Link>
            )}
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto page-enter">
          {children}
        </main>
      </div>
    </div>
  );
};
