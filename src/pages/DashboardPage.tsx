import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Sprout,
  FlaskConical,
  CloudSun,
  History,
  ArrowRight,
  MapPin,
  Droplets,
  Wind,
  BarChart3,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { DemoBanner, ModeBadge } from '../components/DemoBanner';
import { WeatherIcon } from '../components/WeatherIcon';
import { useAuth } from '../context/AuthContext';
import { listPredictions } from '../services/dataService';
import { fetchWeatherByCity } from '../services/weatherApi';
import { PredictionRecord, WeatherData } from '../types';

const TYPE_META: Record<string, { label: string; color: string; pill: string }> = {
  yield: { label: 'Yield', color: '#16a34a', pill: 'bg-emerald-100 text-emerald-800' },
  crop_recommendation: { label: 'Crop Rec', color: '#0d9488', pill: 'bg-teal-100 text-teal-800' },
  fertilizer: { label: 'Fertilizer', color: '#ca8a04', pill: 'bg-amber-100 text-amber-800' },
  weather: { label: 'Weather', color: '#0284c7', pill: 'bg-sky-100 text-sky-800' },
};

export const DashboardPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [records, setRecords] = useState<PredictionRecord[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      try {
        const [preds, wx] = await Promise.all([
          listPredictions(user.id),
          fetchWeatherByCity(profile?.location?.split(',')[0] || 'Pune'),
        ]);
        if (active) {
          setRecords(preds);
          setWeather(wx);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user, profile?.location]);

  const yieldRecords = records.filter((r) => r.type === 'yield');
  const avgYield = yieldRecords.length
    ? (
        yieldRecords.reduce((acc, r) => acc + (Number(r.result?.predictedYield) || 0), 0) /
        yieldRecords.length
      ).toFixed(2)
    : '0.00';

  const latestCropRec = records.find((r) => r.type === 'crop_recommendation');
  const latestCropName = latestCropRec?.crop_name || profile?.primary_crops?.[0] || 'Wheat';

  const yieldTrendData = [...yieldRecords]
    .reverse()
    .slice(-8)
    .map((r, i) => ({
      name: `${r.crop_name || 'Crop'} #${i + 1}`,
      predicted: Number(r.result?.predictedYield) || 0,
      average: Number(r.result?.regionalAverage) || 0,
    }));

  const breakdownData = [
    { name: 'Yield', value: records.filter((r) => r.type === 'yield').length, color: '#16a34a' },
    {
      name: 'Crop Rec',
      value: records.filter((r) => r.type === 'crop_recommendation').length,
      color: '#0d9488',
    },
    {
      name: 'Fertilizer',
      value: records.filter((r) => r.type === 'fertilizer').length,
      color: '#eab308',
    },
    { name: 'Weather', value: records.filter((r) => r.type === 'weather').length, color: '#0ea5e9' },
  ].filter((d) => d.value > 0);

  return (
    <AppShell
      title="Farmer Dashboard"
      subtitle={`Overview for ${profile?.farm_name || 'your farm'}`}
      headerAction={
        <Link to="/yield-prediction" className="agri-btn-primary py-2 px-3.5 text-xs sm:text-sm">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Prediction</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Welcome Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-green-700 text-white shadow-lg">
          <img
            src="/images/soil-seedling.jpg"
            alt="Rich soil with fresh green seedling"
            className="hidden md:block absolute right-0 top-0 h-full w-72 lg:w-96 object-cover opacity-35 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-900 via-emerald-900/90 to-transparent" />
          <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
                Smart Farming Workspace
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
                Welcome back, {profile?.full_name || user?.name || 'Farmer'}!
              </h2>
              <p className="mt-2 text-sm text-emerald-100/90 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-300" />
                  {profile?.location || 'Location not set'}
                </span>
                <span>
                  Farm Size: {profile?.farm_size || 5} {profile?.farm_size_unit || 'hectares'}
                </span>
                <span>Soil: {profile?.primary_soil_type || 'Loamy'}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                to="/yield-prediction"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-900 hover:bg-emerald-50 transition-colors"
              >
                Predict Yield
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/crop-recommendation"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/30 border border-white/30 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-500/45 transition-colors"
              >
                Find Best Crops
              </Link>
            </div>
          </div>
        </div>

        {/* Transparent Demo Banner */}
        <DemoBanner compact />

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="agri-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Analyses
              </span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <History className="w-4 h-4" />
              </div>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-slate-900">
              {loading ? '—' : records.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {yieldRecords.length} yield · {records.length - yieldRecords.length} advisory runs
            </p>
          </div>

          <div className="agri-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Avg Estimated Yield
              </span>
              <div className="p-2 rounded-xl bg-green-50 text-green-600">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-slate-900">
              {loading ? '—' : avgYield}{' '}
              <span className="text-sm font-semibold text-slate-500">t/ha</span>
            </p>
            <p className="text-xs text-amber-700 mt-1 font-medium">Demo simulation average</p>
          </div>

          <div className="agri-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Top Suggested Crop
              </span>
              <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
                <Sprout className="w-4 h-4" />
              </div>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold text-slate-900 truncate">
              {latestCropName}
            </p>
            <Link
              to="/crop-recommendation"
              className="text-xs text-emerald-700 font-semibold mt-1.5 inline-flex items-center gap-1 hover:underline"
            >
              Run fresh crop check <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="agri-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Field Weather
              </span>
              {weather ? (
                <WeatherIcon code={weather.current.iconCode} className="w-5 h-5" />
              ) : (
                <CloudSun className="w-5 h-5 text-sky-500" />
              )}
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-slate-900">
              {weather ? `${weather.current.temperature}°C` : '—'}
            </p>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-2.5">
              <span>{weather?.locationName || 'Loading...'}</span>
              {weather && (
                <span className="inline-flex items-center gap-1 text-sky-600">
                  <Droplets className="w-3 h-3" />
                  {weather.current.humidity}%
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Yield Trend Chart */}
          <div className="lg:col-span-8 agri-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-emerald-600" />
                  Recent Yield Estimates vs Regional Avg
                </h3>
                <p className="text-xs text-slate-500">Tonnes per hectare (t/ha) from saved runs</p>
              </div>
              <ModeBadge mode="demo" />
            </div>

            {yieldTrendData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={yieldTrendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="yieldGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16a34a" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #d1fae5',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="predicted"
                      name="Estimated Yield (t/ha)"
                      stroke="#16a34a"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#yieldGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="average"
                      name="Regional Avg (t/ha)"
                      stroke="#94a3b8"
                      strokeDasharray="4 4"
                      strokeWidth={2}
                      fill="none"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-56 flex flex-col items-center justify-center text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6">
                <TrendingUp className="w-8 h-8 text-emerald-500 mb-2" />
                <p className="text-sm font-semibold text-slate-700">No yield predictions yet</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Run your first yield estimate to populate your personal harvest trend graph.
                </p>
                <Link to="/yield-prediction" className="agri-btn-primary mt-4 py-2 text-xs">
                  Run Yield Prediction
                </Link>
              </div>
            )}
          </div>

          {/* Activity Breakdown */}
          <div className="lg:col-span-4 agri-card p-6 flex flex-col">
            <h3 className="font-display text-base font-bold text-slate-900">
              Analysis Breakdown
            </h3>
            <p className="text-xs text-slate-500 mb-4">By AgriPredict module</p>

            {breakdownData.length > 0 ? (
              <>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={breakdownData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={72}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {breakdownData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '10px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-auto pt-3 border-t border-slate-100">
                  {breakdownData.map((d) => (
                    <div key={d.name} className="flex items-center gap-2 text-xs">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: d.color }}
                      />
                      <span className="text-slate-600">{d.name}</span>
                      <span className="font-bold text-slate-900 ml-auto">{d.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                No activity recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              to: '/yield-prediction',
              title: 'Yield Prediction',
              desc: 'Forecast expected harvest',
              icon: TrendingUp,
              bg: 'bg-emerald-50 text-emerald-700',
            },
            {
              to: '/crop-recommendation',
              title: 'Crop Advisor',
              desc: 'Get top 3 suitable crops',
              icon: Sprout,
              bg: 'bg-teal-50 text-teal-700',
            },
            {
              to: '/fertilizer-recommendation',
              title: 'Fertilizer Plan',
              desc: 'Balance soil NPK & pH',
              icon: FlaskConical,
              bg: 'bg-amber-50 text-amber-700',
            },
            {
              to: '/weather-advisory',
              title: 'Weather Advisory',
              desc: '7-day farm risk tips',
              icon: CloudSun,
              bg: 'bg-sky-50 text-sky-700',
            },
          ].map(({ to, title, desc, icon: Icon, bg }) => (
            <Link key={to} to={to} className="agri-card-hover p-4 flex items-center gap-3.5 group">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {title}
                </p>
                <p className="text-xs text-slate-500 truncate">{desc}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent History + Weather Snapshot */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 agri-card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                Recent Predictions & Plans
              </h3>
              <Link
                to="/history"
                className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {records.slice(0, 5).map((r) => {
                const meta = TYPE_META[r.type] || TYPE_META.yield;
                return (
                  <div
                    key={r.id}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-emerald-50/30 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${meta.pill}`}
                        >
                          {meta.label}
                        </span>
                        <p className="text-sm font-semibold text-slate-900 truncate">{r.title}</p>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{r.summary}</p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="text-xs font-bold text-emerald-700">{r.primary_metric}</p>
                      <p className="text-[11px] text-slate-400">
                        {new Date(r.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                );
              })}
              {!loading && records.length === 0 && (
                <div className="p-8 text-center text-sm text-slate-500">
                  No predictions saved yet. Use any tool above to get started!
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 agri-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                Weather Snapshot
              </h3>
              {weather && <ModeBadge mode={weather.sourceMode} />}
            </div>

            {weather ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-100 p-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{weather.locationName}</p>
                    <p className="font-display text-3xl font-extrabold text-slate-900 mt-0.5">
                      {weather.current.temperature}°C
                    </p>
                    <p className="text-xs font-medium text-slate-600">{weather.current.condition}</p>
                  </div>
                  <WeatherIcon code={weather.current.iconCode} className="w-12 h-12" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-slate-50 p-3 flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-sky-500" />
                    <div>
                      <p className="text-slate-400">Humidity</p>
                      <p className="font-bold text-slate-800">{weather.current.humidity}%</p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 flex items-center gap-2">
                    <Wind className="w-4 h-4 text-emerald-500" />
                    <div>
                      <p className="text-slate-400">Wind</p>
                      <p className="font-bold text-slate-800">{weather.current.windSpeed} km/h</p>
                    </div>
                  </div>
                </div>

                {weather.advisories[0] && (
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
                    <p className="text-[11px] font-bold uppercase text-emerald-800">
                      Top Tip · {weather.advisories[0].category}
                    </p>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                      {weather.advisories[0].advice}
                    </p>
                  </div>
                )}

                <Link
                  to="/weather-advisory"
                  className="agri-btn-secondary w-full py-2 text-xs"
                >
                  Open Full 7-Day Advisory
                </Link>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Fetching weather conditions...</p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
