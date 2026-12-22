import React, { useState } from 'react';
import {
  Sprout,
  Loader2,
  Award,
  Droplets,
  Clock,
  CheckCircle2,
  BookmarkCheck,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { DemoBanner, ModeBadge } from '../components/DemoBanner';
import { SliderField } from '../components/SliderField';
import { SOIL_TYPES } from '../data/agronomyData';
import { recommendCrops } from '../services/mlApi';
import { savePrediction } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CropRecInput, CropRecResult, SoilType } from '../types';

const PRESETS: { label: string; data: CropRecInput }[] = [
  {
    label: 'Warm Monsoon',
    data: {
      nitrogen: 90,
      phosphorus: 48,
      potassium: 44,
      ph: 6.3,
      rainfall: 220,
      temperature: 27,
      humidity: 80,
      soilType: 'Alluvial',
    },
  },
  {
    label: 'Cool Winter',
    data: {
      nitrogen: 100,
      phosphorus: 52,
      potassium: 42,
      ph: 6.8,
      rainfall: 85,
      temperature: 17,
      humidity: 55,
      soilType: 'Loamy',
    },
  },
  {
    label: 'Dry Black Soil',
    data: {
      nitrogen: 35,
      phosphorus: 48,
      potassium: 36,
      ph: 7.2,
      rainfall: 70,
      temperature: 23,
      humidity: 48,
      soilType: 'Black Cotton',
    },
  },
];

export const CropRecommendationPage: React.FC = () => {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState<CropRecInput>({
    nitrogen: 90,
    phosphorus: 48,
    potassium: 44,
    ph: 6.5,
    rainfall: 185,
    temperature: 26,
    humidity: 72,
    soilType: (profile?.primary_soil_type as SoilType) || 'Loamy',
  });

  const [result, setResult] = useState<CropRecResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = <K extends keyof CropRecInput>(key: K, val: CropRecInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    try {
      const res = await recommendCrops(form);
      setResult(res);

      if (user) {
        const best = res.topCrops[0];
        await savePrediction({
          user_id: user.id,
          type: 'crop_recommendation',
          title: 'Top 3 Crop Recommendation',
          summary: `Best matches: ${res.topCrops.map((c) => `${c.cropName} (${c.suitabilityScore}%)`).join(', ')}`,
          crop_name: best.cropName,
          primary_metric: `${best.cropName} · ${best.suitabilityScore}% fit`,
          inputs: form as unknown as Record<string, unknown>,
          result: res as unknown as Record<string, unknown>,
          source_mode: res.sourceMode,
        });
        setSaved(true);
        showToast(
          'Top 3 crops identified & saved',
          `#1 Match: ${best.cropName} (${best.suitabilityScore}% suitability)`
        );
      }
    } catch (err) {
      showToast('Error', err instanceof Error ? err.message : 'Unable to analyze soil.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const radarData = result
    ? [
        {
          metric: 'Nitrogen',
          YourSoil: result.soilProfileNormalized.nitrogen,
          TopCrop: result.topCrops[0].radarProfile.nitrogen,
        },
        {
          metric: 'Phosphorus',
          YourSoil: result.soilProfileNormalized.phosphorus,
          TopCrop: result.topCrops[0].radarProfile.phosphorus,
        },
        {
          metric: 'Potassium',
          YourSoil: result.soilProfileNormalized.potassium,
          TopCrop: result.topCrops[0].radarProfile.potassium,
        },
        {
          metric: 'Soil pH',
          YourSoil: result.soilProfileNormalized.ph,
          TopCrop: result.topCrops[0].radarProfile.ph,
        },
        {
          metric: 'Rainfall',
          YourSoil: result.soilProfileNormalized.rainfall,
          TopCrop: result.topCrops[0].radarProfile.rainfall,
        },
        {
          metric: 'Temp',
          YourSoil: result.soilProfileNormalized.temperature,
          TopCrop: result.topCrops[0].radarProfile.temperature,
        },
      ]
    : [];

  const rankBadge = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-emerald-600 to-green-600 text-white';
    if (rank === 2) return 'bg-teal-100 text-teal-800';
    return 'bg-amber-100 text-amber-800';
  };

  return (
    <AppShell
      title="Crop Recommendation"
      subtitle="Discover the top 3 suitable crops based on soil nutrients, pH, rainfall & temperature"
    >
      <div className="space-y-6">
        <DemoBanner sourceMode={result?.sourceMode || 'demo'} message={result?.disclaimer} />

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Form */}
          <form onSubmit={handleRecommend} className="lg:col-span-4 agri-card p-6 space-y-5">
            <h2 className="font-display text-base font-bold text-slate-900">
              Soil & Climate Inputs
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setForm(p.data)}
                  className="rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div>
              <label className="agri-label">Soil Type</label>
              <select
                className="agri-input"
                value={form.soilType}
                onChange={(e) => update('soilType', e.target.value as SoilType)}
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4 pt-2 border-t border-slate-100">
              <SliderField
                label="Nitrogen (N)"
                unit="kg/ha"
                min={0}
                max={180}
                value={form.nitrogen}
                onChange={(v) => update('nitrogen', v)}
              />
              <SliderField
                label="Phosphorus (P)"
                unit="kg/ha"
                min={0}
                max={110}
                value={form.phosphorus}
                onChange={(v) => update('phosphorus', v)}
              />
              <SliderField
                label="Potassium (K)"
                unit="kg/ha"
                min={0}
                max={130}
                value={form.potassium}
                onChange={(v) => update('potassium', v)}
              />
              <SliderField
                label="Soil pH"
                min={4.0}
                max={9.5}
                step={0.1}
                value={form.ph}
                onChange={(v) => update('ph', v)}
              />
              <SliderField
                label="Rainfall"
                unit="mm"
                min={20}
                max={360}
                value={form.rainfall}
                onChange={(v) => update('rainfall', v)}
              />
              <SliderField
                label="Temperature"
                unit="°C"
                min={8}
                max={42}
                value={form.temperature}
                onChange={(v) => update('temperature', v)}
              />
              <SliderField
                label="Humidity"
                unit="%"
                min={20}
                max={98}
                value={form.humidity}
                onChange={(v) => update('humidity', v)}
              />
            </div>

            <button type="submit" disabled={loading} className="agri-btn-primary w-full py-3">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Matching Best Crops...
                </>
              ) : (
                <>
                  <Sprout className="w-4 h-4" />
                  Recommend Top 3 Crops
                </>
              )}
            </button>
          </form>

          {/* Results */}
          <div className="lg:col-span-8 space-y-6">
            {!result ? (
              <div className="agri-card p-10 text-center flex flex-col items-center justify-center min-h-[420px]">
                <div className="h-16 w-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Find Your Ideal Crops
                </h3>
                <p className="mt-2 text-sm text-slate-500 max-w-md">
                  Enter your soil nutrient levels, pH, rainfall, and temperature to see the top 3
                  crops ranked with agronomic match scores and clear reasoning.
                </p>
              </div>
            ) : (
              <>
                <div className="agri-card p-5 flex flex-wrap items-center justify-between gap-3 bg-emerald-50/60 border-emerald-200">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                        Soil Profile Summary
                      </span>
                      <ModeBadge mode={result.sourceMode} />
                    </div>
                    <p className="text-sm text-slate-700">{result.soilHealthSummary}</p>
                  </div>
                  {saved && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <BookmarkCheck className="w-3.5 h-3.5" />
                      Saved
                    </span>
                  )}
                </div>

                {/* Top 3 Ranked Cards */}
                <div className="space-y-4">
                  {result.topCrops.map((crop) => (
                    <div
                      key={crop.cropName}
                      className={`agri-card p-6 ${
                        crop.rank === 1 ? 'ring-2 ring-emerald-500/30 border-emerald-300' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold ${rankBadge(crop.rank)}`}
                            >
                              <Award className="w-3.5 h-3.5" />#{crop.rank}{' '}
                              {crop.rank === 1 ? 'Best Match' : crop.rank === 2 ? 'Strong Match' : 'Great Alternative'}
                            </span>
                            <span className="text-xs font-medium text-slate-500">
                              {crop.season}
                            </span>
                          </div>
                          <h3 className="font-display text-2xl font-extrabold text-slate-900">
                            {crop.cropName}
                          </h3>
                        </div>

                        <div className="text-right">
                          <p className="text-[11px] font-semibold uppercase text-slate-400">
                            Suitability Score
                          </p>
                          <p className="font-display text-3xl font-extrabold text-emerald-700">
                            {crop.suitabilityScore}%
                          </p>
                        </div>
                      </div>

                      {/* Score bar */}
                      <div className="mt-3 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            crop.rank === 1
                              ? 'bg-gradient-to-r from-emerald-500 to-green-600'
                              : crop.rank === 2
                                ? 'bg-teal-500'
                                : 'bg-amber-500'
                          }`}
                          style={{ width: `${crop.suitabilityScore}%` }}
                        />
                      </div>

                      {/* Meta specs */}
                      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                        <div className="rounded-xl bg-slate-50 p-2.5">
                          <span className="text-slate-400 block">Expected Yield</span>
                          <span className="font-bold text-slate-800">{crop.expectedYieldRange}</span>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-2.5">
                          <span className="text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Duration
                          </span>
                          <span className="font-bold text-slate-800">{crop.growingDuration}</span>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-2.5">
                          <span className="text-slate-400 flex items-center gap-1">
                            <Droplets className="w-3 h-3 text-sky-500" /> Water Need
                          </span>
                          <span className="font-bold text-slate-800">{crop.waterRequirement}</span>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-2.5">
                          <span className="text-slate-400 block">Ideal pH</span>
                          <span className="font-bold text-slate-800">{crop.idealPH}</span>
                        </div>
                      </div>

                      {/* Reasons */}
                      <div className="mt-4 pt-4 border-t border-slate-100">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Why {crop.cropName} fits your farm
                        </p>
                        <ul className="space-y-1.5">
                          {crop.reasons.map((reason, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Radar Comparison */}
                <div className="agri-card p-6">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Soil Profile vs Ideal Target ({result.topCrops[0].cropName})
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Normalized compatibility scale (0–100)
                  </p>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#e2e8f0" />
                        <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12, fill: '#334155' }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                        <Radar
                          name="Your Soil"
                          dataKey="YourSoil"
                          stroke="#16a34a"
                          fill="#22c55e"
                          fillOpacity={0.35}
                        />
                        <Radar
                          name={`Ideal ${result.topCrops[0].cropName}`}
                          dataKey="TopCrop"
                          stroke="#0284c7"
                          fill="#0ea5e9"
                          fillOpacity={0.18}
                        />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
