import React, { useEffect, useState } from 'react';
import {
  Search,
  MapPin,
  Droplets,
  Wind,
  Gauge,
  Sun,
  Loader2,
  BookmarkPlus,
  CheckCircle2,
  AlertTriangle,
  Info,
  Navigation,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { DemoBanner, ModeBadge } from '../components/DemoBanner';
import { WeatherIcon } from '../components/WeatherIcon';
import { WEATHER_PRESET_CITIES } from '../data/agronomyData';
import { fetchWeatherByCity, fetchWeatherByCoords } from '../services/weatherApi';
import { savePrediction } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { WeatherData } from '../types';

export const WeatherAdvisoryPage: React.FC = () => {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [query, setQuery] = useState(profile?.location?.split(',')[0] || 'Pune');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCity = async (city: string) => {
    setLoading(true);
    try {
      const data = await fetchWeatherByCity(city);
      setWeather(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCity(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) loadCity(query.trim());
  };

  const handleGeolocate = () => {
    if (!navigator.geolocation) {
      showToast('Unavailable', 'Browser geolocation is not supported on this device.', 'error');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const data = await fetchWeatherByCoords(
          pos.coords.latitude,
          pos.coords.longitude,
          'My Farm Location',
          `${pos.coords.latitude.toFixed(2)}°N, ${pos.coords.longitude.toFixed(2)}°E`
        );
        setWeather(data);
        setLoading(false);
      },
      () => {
        setLoading(false);
        showToast('Permission denied', 'Allow location access or search by city name.', 'info');
      }
    );
  };

  const handleSaveSnapshot = async () => {
    if (!weather || !user) return;
    setSaving(true);
    try {
      await savePrediction({
        user_id: user.id,
        type: 'weather',
        title: `Weather Advisory — ${weather.locationName}`,
        summary: `${weather.current.temperature}°C, ${weather.current.condition}, Humidity ${weather.current.humidity}%. ${weather.advisories[0]?.title || ''}`,
        crop_name: null,
        primary_metric: `${weather.current.temperature}°C · ${weather.current.humidity}% RH`,
        inputs: { location: weather.locationName, region: weather.region },
        result: {
          current: weather.current,
          advisories: weather.advisories,
        },
        source_mode: weather.sourceMode,
      });
      showToast('Advisory saved', `Weather snapshot for ${weather.locationName} added to history.`);
    } finally {
      setSaving(false);
    }
  };

  const chartData =
    weather?.forecast.map((d) => ({
      day: d.dayName,
      max: d.tempMax,
      min: d.tempMin,
      rain: d.rainfallMm,
    })) || [];

  return (
    <AppShell
      title="Weather Advisory"
      subtitle="Live forecasts and actionable farming suggestions tailored to local conditions"
    >
      <div className="space-y-6">
        {/* Search & Presets */}
        <div className="agri-card p-5 space-y-3.5">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or agricultural district (e.g., Pune, Ludhiana, Indore)..."
                className="agri-input pl-10"
              />
            </div>
            <button type="submit" disabled={loading} className="agri-btn-primary">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Check Weather
            </button>
            <button
              type="button"
              onClick={handleGeolocate}
              className="agri-btn-secondary"
              title="Use my location"
            >
              <Navigation className="w-4 h-4" />
              <span className="sm:hidden md:inline">GPS</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 mr-1">Quick regions:</span>
            {WEATHER_PRESET_CITIES.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  setQuery(c.name);
                  loadCity(c.name);
                }}
                className="rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {weather && (
          <DemoBanner
            sourceMode={weather.sourceMode}
            message={
              weather.sourceMode === 'live_weather'
                ? `Live weather forecast powered by Open-Meteo for ${weather.locationName}, ${weather.region}.`
                : weather.disclaimer
            }
          />
        )}

        {loading && !weather ? (
          <div className="agri-card p-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            <p className="text-sm text-slate-500">Loading forecast & farming advisories...</p>
          </div>
        ) : weather ? (
          <>
            {/* Current Conditions Hero */}
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-emerald-800 via-teal-700 to-sky-700 text-white p-7 shadow-lg flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-emerald-100 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {weather.region}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold mt-0.5">
                      {weather.locationName}
                    </h2>
                  </div>
                  <ModeBadge mode={weather.sourceMode} />
                </div>

                <div className="my-6 flex items-center justify-between">
                  <div>
                    <p className="font-display text-6xl font-extrabold leading-none">
                      {weather.current.temperature}°
                    </p>
                    <p className="text-sm font-medium text-emerald-100 mt-2">
                      {weather.current.condition} · Feels like {weather.current.feelsLike}°C
                    </p>
                  </div>
                  <div className="p-4 rounded-3xl bg-white/15 backdrop-blur-md">
                    <WeatherIcon code={weather.current.iconCode} className="w-14 h-14 text-white" />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/20 text-xs">
                  <span>Rain now: {weather.current.precipitation} mm</span>
                  {user && (
                    <button
                      onClick={handleSaveSnapshot}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white text-emerald-900 font-semibold px-3 py-1.5 hover:bg-emerald-50 transition-colors"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      {saving ? 'Saving...' : 'Save Snapshot'}
                    </button>
                  )}
                </div>
              </div>

              {/* Metric Cards */}
              <div className="lg:col-span-7 grid grid-cols-2 gap-4">
                {[
                  {
                    label: 'Humidity',
                    value: `${weather.current.humidity}%`,
                    sub: weather.current.humidity > 75 ? 'High fungal watch' : 'Balanced air moisture',
                    icon: Droplets,
                    color: 'bg-sky-50 text-sky-600',
                  },
                  {
                    label: 'Wind Speed',
                    value: `${weather.current.windSpeed} km/h`,
                    sub: weather.current.windSpeed > 18 ? 'Caution for spraying' : 'Calm spray window',
                    icon: Wind,
                    color: 'bg-emerald-50 text-emerald-600',
                  },
                  {
                    label: 'UV Index',
                    value: `${weather.current.uvIndex}`,
                    sub: weather.current.uvIndex >= 8 ? 'Very high solar load' : 'Moderate daylight UV',
                    icon: Sun,
                    color: 'bg-amber-50 text-amber-600',
                  },
                  {
                    label: 'Pressure',
                    value: `${weather.current.pressure} hPa`,
                    sub: weather.current.pressure < 1006 ? 'Low pressure / rain possible' : 'Stable weather pattern',
                    icon: Gauge,
                    color: 'bg-indigo-50 text-indigo-600',
                  },
                ].map(({ label, value, sub, icon: Icon, color }) => (
                  <div key={label} className="agri-card p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {label}
                      </span>
                      <div className={`p-2 rounded-xl ${color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="font-display text-3xl font-extrabold text-slate-900 my-2">
                      {value}
                    </p>
                    <p className="text-xs text-slate-500">{sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Farming Advisories */}
            <div className="agri-card p-6">
              <h3 className="font-display text-base font-bold text-slate-900 mb-4">
                Actionable Farming Advisories
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {weather.advisories.map((adv) => {
                  const style =
                    adv.severity === 'good'
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : adv.severity === 'caution'
                        ? 'border-amber-200 bg-amber-50/60'
                        : 'border-red-200 bg-red-50/60';
                  const Icon =
                    adv.severity === 'good'
                      ? CheckCircle2
                      : adv.severity === 'caution'
                        ? Info
                        : AlertTriangle;
                  const iconColor =
                    adv.severity === 'good'
                      ? 'text-emerald-600'
                      : adv.severity === 'caution'
                        ? 'text-amber-600'
                        : 'text-red-500';
                  return (
                    <div key={adv.id} className={`rounded-2xl border p-4 ${style}`}>
                      <div className="flex items-start gap-3">
                        <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            {adv.category}
                          </span>
                          <h4 className="font-display text-sm font-bold text-slate-900">
                            {adv.title}
                          </h4>
                          <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                            {adv.advice}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 7-Day Forecast Strip + Chart */}
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 agri-card p-6">
                <h3 className="font-display text-base font-bold text-slate-900 mb-1">
                  7-Day Temperature & Rainfall Trend
                </h3>
                <p className="text-xs text-slate-500 mb-4">Daily high/low (°C) & precipitation (mm)</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#334155' }} />
                      <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#64748b' }} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#0284c7' }} />
                      <Tooltip
                        contentStyle={{ borderRadius: '10px', border: '1px solid #d1fae5', fontSize: '12px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar
                        yAxisId="right"
                        dataKey="rain"
                        name="Rainfall (mm)"
                        fill="#38bdf8"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={32}
                      />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="max"
                        name="Max Temp (°C)"
                        stroke="#16a34a"
                        strokeWidth={2.5}
                      />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="min"
                        name="Min Temp (°C)"
                        stroke="#94a3b8"
                        strokeDasharray="4 4"
                        strokeWidth={2}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 agri-card p-6">
                <h3 className="font-display text-base font-bold text-slate-900 mb-4">
                  7-Day Outlook
                </h3>
                <div className="divide-y divide-slate-100">
                  {weather.forecast.map((d) => (
                    <div key={d.date} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <WeatherIcon code={d.iconCode} className="w-5 h-5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800">{d.dayName}</p>
                          <p className="text-[11px] text-slate-500 truncate">{d.condition}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs shrink-0">
                        <span className="text-sky-600 font-medium w-14 text-right">
                          {d.rainfallMm} mm
                        </span>
                        <span className="font-bold text-slate-900 w-16 text-right">
                          {d.tempMax}° / <span className="text-slate-400 font-normal">{d.tempMin}°</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  );
};
