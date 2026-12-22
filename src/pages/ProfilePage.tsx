import React, { useEffect, useState } from 'react';
import {
  User,
  Save,
  Loader2,
  Database,
  Cpu,
  CheckCircle2,
  AlertCircle,
  LogOut,
  MapPin,
  Tractor,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CROP_NAMES, SOIL_TYPES } from '../data/agronomyData';
import { isLiveMLConfigured } from '../services/mlApi';
import { listPredictions } from '../services/dataService';
import { SoilType, UserProfile } from '../types';

export const ProfilePage: React.FC = () => {
  const { user, profile, saveProfile, signOut, isSupabaseReady } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState<UserProfile | null>(profile);
  const [saving, setSaving] = useState(false);
  const [totalPredictions, setTotalPredictions] = useState(0);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    listPredictions(user.id)
      .then((list) => setTotalPredictions(list.length))
      .catch(() => {});
  }, [user]);

  const toggleCrop = (crop: string) => {
    if (!form) return;
    const exists = form.primary_crops.includes(crop);
    setForm({
      ...form,
      primary_crops: exists
        ? form.primary_crops.filter((c) => c !== crop)
        : [...form.primary_crops, crop],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      await saveProfile(form);
      showToast(
        'Profile updated',
        isSupabaseReady && !user?.isDemo
          ? 'Changes synced to Supabase.'
          : 'Saved in local demo storage.'
      );
    } catch (err) {
      showToast('Update failed', err instanceof Error ? err.message : 'Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (!form) {
    return (
      <AppShell title="Farm Profile">
        <div className="agri-card p-10 text-center text-sm text-slate-500">Loading profile...</div>
      </AppShell>
    );
  }

  const initials = (form.full_name || 'F')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <AppShell
      title="Farm Profile & Settings"
      subtitle="Manage your personal details, default soil preferences, and integration status"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Profile Form */}
        <form onSubmit={handleSave} className="lg:col-span-8 space-y-6">
          <div className="agri-card p-6">
            <div className="flex flex-wrap items-center gap-4 pb-6 mb-6 border-b border-slate-100">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-green-700 text-2xl font-extrabold text-white shadow-md">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-display text-xl font-bold text-slate-900 truncate">
                  {form.full_name || 'Farmer'}
                </h2>
                <p className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
                  <span>{form.email}</span>
                  <span className="inline-flex items-center gap-1">
                    <Tractor className="w-3.5 h-3.5 text-emerald-600" />
                    {form.farm_name || 'No farm name yet'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    {form.location || 'No location yet'}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="agri-label">Full Name</label>
                <input
                  type="text"
                  className="agri-input"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="agri-label">Email Address</label>
                <input type="email" className="agri-input" value={form.email} disabled />
              </div>
              <div>
                <label className="agri-label">Phone Number</label>
                <input
                  type="tel"
                  className="agri-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </div>
              <div>
                <label className="agri-label">Farm Name</label>
                <input
                  type="text"
                  className="agri-input"
                  value={form.farm_name}
                  onChange={(e) => setForm({ ...form, farm_name: e.target.value })}
                  placeholder="Green Valley Farms"
                />
              </div>
              <div>
                <label className="agri-label">Location (City, State)</label>
                <input
                  type="text"
                  className="agri-input"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Pune, Maharashtra"
                />
              </div>
              <div>
                <label className="agri-label">Primary Soil Type</label>
                <select
                  className="agri-input"
                  value={form.primary_soil_type}
                  onChange={(e) =>
                    setForm({ ...form, primary_soil_type: e.target.value as SoilType })
                  }
                >
                  {SOIL_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="agri-label">Farm Size</label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.1}
                    className="agri-input"
                    value={form.farm_size}
                    onChange={(e) =>
                      setForm({ ...form, farm_size: parseFloat(e.target.value) || 0.1 })
                    }
                  />
                </div>
                <div>
                  <label className="agri-label">Unit</label>
                  <select
                    className="agri-input"
                    value={form.farm_size_unit}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        farm_size_unit: e.target.value as 'hectares' | 'acres',
                      })
                    }
                  >
                    <option value="hectares">Hectares</option>
                    <option value="acres">Acres</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="agri-label">Preferred Measurements</label>
                <select
                  className="agri-input"
                  value={form.preferred_units}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferred_units: e.target.value as 'metric' | 'imperial',
                    })
                  }
                >
                  <option value="metric">Metric (°C, kg/ha, mm)</option>
                  <option value="imperial">Imperial (°F, lb/ac, in)</option>
                </select>
              </div>
            </div>

            {/* Primary Crops */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <label className="agri-label mb-2.5">Primary Crops Grown</label>
              <div className="flex flex-wrap gap-2">
                {CROP_NAMES.map((crop) => {
                  const selected = form.primary_crops.includes(crop);
                  return (
                    <button
                      type="button"
                      key={crop}
                      onClick={() => toggleCrop(crop)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all ${
                        selected
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50'
                      }`}
                    >
                      {crop}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button type="submit" disabled={saving} className="agri-btn-primary">
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving Profile...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Right Status & Integration Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="agri-card p-6">
            <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
              <User className="w-4 h-4 text-emerald-600" />
              Account Summary
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Saved Predictions</span>
                <span className="font-bold text-slate-900">{totalPredictions}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Account Mode</span>
                <span className="font-bold text-emerald-700">
                  {user?.isDemo ? 'Local Demo' : 'Cloud Verified'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500">Member Since</span>
                <span className="font-bold text-slate-900">
                  {new Date(form.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div className="agri-card p-6 space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Backend & AI/ML Integration
            </h3>

            {/* Supabase status */}
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between mb-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  Supabase Auth & DB
                </span>
                {isSupabaseReady ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                )}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {isSupabaseReady
                  ? 'Connected via VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY.'
                  : 'Not connected yet. Copy .env.example to .env, add your Supabase keys, and run supabase/schema.sql.'}
              </p>
            </div>

            {/* ML API status */}
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between mb-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Cpu className="w-3.5 h-3.5 text-emerald-600" />
                  ML Model Endpoint
                </span>
                {isLiveMLConfigured ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                )}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {isLiveMLConfigured
                  ? 'Live ML API endpoint active.'
                  : 'Using clearly labeled Demo Simulation. Set VITE_ML_API_URL to plug in your FastAPI/Flask model server.'}
              </p>
            </div>

            <pre className="rounded-xl bg-slate-900 text-emerald-200 p-3 text-[10px] overflow-x-auto leading-relaxed">
{`VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ML_API_URL=http://localhost:8000`}
            </pre>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
