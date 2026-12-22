import React, { useState } from 'react';
import {
  TrendingUp,
  Loader2,
  BookmarkCheck,
  CheckCircle2,
  Sparkles,
  Download,
  RotateCcw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { DemoBanner, ModeBadge } from '../components/DemoBanner';
import { SliderField } from '../components/SliderField';
import { CROP_NAMES, SOIL_TYPES } from '../data/agronomyData';
import { predictCropYield } from '../services/mlApi';
import { savePrediction } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SoilType, YieldInput, YieldResult } from '../types';

const PRESETS: { label: string; data: YieldInput }[] = [
  {
    label: 'Optimal Rice Field',
    data: {
      cropName: 'Rice',
      soilType: 'Alluvial',
      nitrogen: 95,
      phosphorus: 48,
      potassium: 42,
      temperature: 27,
      rainfall: 225,
      humidity: 80,
      ph: 6.4,
      areaHectares: 3.5,
    },
  },
  {
    label: 'Wheat Belt (Rabi)',
    data: {
      cropName: 'Wheat',
      soilType: 'Loamy',
      nitrogen: 102,
      phosphorus: 50,
      potassium: 40,
      temperature: 18,
      rainfall: 95,
      humidity: 58,
      ph: 6.8,
      areaHectares: 5.0,
    },
  },
  {
    label: 'Cotton Black Soil',
    data: {
      cropName: 'Cotton',
      soilType: 'Black Cotton',
      nitrogen: 72,
      phosphorus: 40,
      potassium: 42,
      temperature: 30,
      rainfall: 115,
      humidity: 56,
      ph: 7.2,
      areaHectares: 4.0,
    },
  },
];

export const YieldPredictionPage: React.FC = () => {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState<YieldInput>({
    cropName: 'Wheat',
    soilType: (profile?.primary_soil_type as SoilType) || 'Loamy',
    nitrogen: 96,
    phosphorus: 48,
    potassium: 40,
    temperature: 20,
    rainfall: 100,
    humidity: 60,
    ph: 6.6,
    areaHectares: profile?.farm_size || 4.0,
  });

  const [result, setResult] = useState<YieldResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = <K extends keyof YieldInput>(key: K, val: YieldInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    try {
      const prediction = await predictCropYield(form);
      setResult(prediction);

      // Automatically save to history when user is logged in
      if (user) {
        setSaving(true);
        await savePrediction({
          user_id: user.id,
          type: 'yield',
          title: `${form.cropName} Yield Prediction`,
          summary: `Estimated ${prediction.predictedYield} t/ha (${prediction.percentVsAverage >= 0 ? '+' : ''}${prediction.percentVsAverage}% vs avg) on ${form.areaHectares} ha ${form.soilType} field`,
          crop_name: form.cropName,
          primary_metric: `${prediction.predictedYield} t/ha`,
          inputs: form as unknown as Record<string, unknown>,
          result: prediction as unknown as Record<string, unknown>,
          source_mode: prediction.sourceMode,
        });
        setSaved(true);
        showToast(
          'Yield estimate generated & saved',
          prediction.sourceMode === 'demo'
            ? 'Demo simulation saved to your Prediction History.'
            : 'Live ML result saved to your Prediction History.'
        );
      }
    } catch (err) {
      showToast('Prediction error', err instanceof Error ? err.message : 'Please try again.', 'error');
    } finally {
      setLoading(false);
      setSaving(false);
    }
  };

  const handleDownloadJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify({ inputs: form, result }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agripredict-yield-${form.cropName.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="Crop Yield Prediction"
      subtitle="Estimate expected harvest yield with visual benchmark and growth charts"
    >
      <div className="space-y-6">
        <DemoBanner
          sourceMode={result?.sourceMode || 'demo'}
          message={result?.disclaimer}
        />

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Input Form */}
          <form onSubmit={handlePredict} className="lg:col-span-5 agri-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">
                Field & Soil Parameters
              </h2>
              <button
                type="button"
                onClick={() => setForm(PRESETS[1].data)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-emerald-700"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {/* Quick Presets */}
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

            {/* Crop, Soil, Area */}
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="agri-label">Crop Name</label>
                <select
                  className="agri-input"
                  value={form.cropName}
                  onChange={(e) => update('cropName', e.target.value)}
                >
                  {CROP_NAMES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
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
            </div>

            <div>
              <label className="agri-label">Field Area (Hectares)</label>
              <input
                type="number"
                min={0.1}
                step={0.1}
                value={form.areaHectares}
                onChange={(e) => update('areaHectares', parseFloat(e.target.value) || 0.1)}
                className="agri-input"
              />
            </div>

            {/* NPK */}
            <div className="pt-3 border-t border-slate-100 space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Soil Nutrients (NPK)
              </p>
              <SliderField
                label="Nitrogen (N)"
                unit="kg/ha"
                min={0}
                max={200}
                value={form.nitrogen}
                onChange={(v) => update('nitrogen', v)}
              />
              <SliderField
                label="Phosphorus (P)"
                unit="kg/ha"
                min={0}
                max={120}
                value={form.phosphorus}
                onChange={(v) => update('phosphorus', v)}
              />
              <SliderField
                label="Potassium (K)"
                unit="kg/ha"
                min={0}
                max={150}
                value={form.potassium}
                onChange={(v) => update('potassium', v)}
              />
              <SliderField
                label="Soil pH"
                min={4.0}
                max={9.5}
                step={0.1}
                hint={form.ph < 6 ? 'Acidic' : form.ph > 7.5 ? 'Alkaline' : 'Neutral'}
                value={form.ph}
                onChange={(v) => update('ph', v)}
              />
            </div>

            {/* Climate */}
            <div className="pt-3 border-t border-slate-100 space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                Weather & Climate
              </p>
              <SliderField
                label="Temperature"
                unit="°C"
                min={5}
                max={45}
                value={form.temperature}
                onChange={(v) => update('temperature', v)}
              />
              <SliderField
                label="Seasonal Rainfall"
                unit="mm"
                min={10}
                max={400}
                value={form.rainfall}
                onChange={(v) => update('rainfall', v)}
              />
              <SliderField
                label="Humidity"
                unit="%"
                min={15}
                max={100}
                value={form.humidity}
                onChange={(v) => update('humidity', v)}
              />
            </div>

            <button type="submit" disabled={loading} className="agri-btn-primary w-full py-3">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Calculating Yield Estimate...
                </>
              ) : (
                <>
                  <TrendingUp className="w-4 h-4" />
                  Predict Crop Yield
                </>
              )}
            </button>
          </form>

          {/* Results Column */}
          <div className="lg:col-span-7 space-y-6">
            {!result ? (
              <div className="agri-card p-10 text-center flex flex-col items-center justify-center min-h-[420px]">
                <div className="h-16 w-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Ready to Estimate Your Harvest
                </h3>
                <p className="mt-2 text-sm text-slate-500 max-w-md">
                  Adjust the soil nutrient, climate, and crop parameters on the left, then click{' '}
                  <strong className="text-emerald-700">Predict Crop Yield</strong> to generate
                  benchmark charts, growth projections, and field advice.
                </p>
              </div>
            ) : (
              <>
                {/* Main KPI Banner */}
                <div className="agri-card p-6 bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-600 text-white border-0 shadow-lg">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                          {form.cropName} · {form.soilType} Soil
                        </span>
                        <ModeBadge mode={result.sourceMode} />
                      </div>
                      <div className="mt-2 flex items-baseline gap-2.5">
                        <span className="font-display text-4xl sm:text-5xl font-extrabold">
                          {result.predictedYield}
                        </span>
                        <span className="text-base font-semibold text-emerald-100">
                          tonnes / ha
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-emerald-100/90">
                        Likely range: {result.confidenceRange.low}–{result.confidenceRange.high}{' '}
                        t/ha · Rating: <strong>{result.rating}</strong>
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <div className="rounded-2xl bg-white/15 backdrop-blur-md px-4 py-2.5 text-right border border-white/20">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                          Total Field Harvest
                        </p>
                        <p className="font-display text-2xl font-extrabold">
                          {result.totalHarvest} t
                        </p>
                        <p className="text-[10px] text-emerald-100">
                          for {form.areaHectares} hectares
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="font-semibold">
                      {result.percentVsAverage >= 0 ? '▲' : '▼'}{' '}
                      {Math.abs(result.percentVsAverage)}% vs Regional Average (
                      {result.regionalAverage} t/ha)
                    </span>
                    <div className="flex items-center gap-2">
                      {saved && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 font-medium">
                          <BookmarkCheck className="w-3.5 h-3.5" />
                          {saving ? 'Saving...' : 'Saved to History'}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={handleDownloadJson}
                        className="inline-flex items-center gap-1 rounded-full bg-white text-emerald-900 font-semibold px-3 py-1 hover:bg-emerald-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        JSON
                      </button>
                    </div>
                  </div>
                </div>

                {/* Two Charts Row */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="agri-card p-5">
                    <h3 className="font-display text-sm font-bold text-slate-900 mb-1">
                      Yield Benchmark Comparison
                    </h3>
                    <p className="text-[11px] text-slate-500 mb-4">Tonnes per hectare (t/ha)</p>
                    <div className="h-52">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={result.comparisonData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
                          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                          <Tooltip
                            contentStyle={{ borderRadius: '10px', border: '1px solid #d1fae5', fontSize: '12px' }}
                          />
                          <Bar dataKey="yield" name="Yield (t/ha)" radius={[8, 8, 0, 0]} maxBarSize={54}>
                            {result.comparisonData.map((entry) => (
                              <Cell key={entry.label} fill={entry.fill} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="agri-card p-5">
                    <h3 className="font-display text-sm font-bold text-slate-900 mb-1">
                      Growth Stage Projection
                    </h3>
                    <p className="text-[11px] text-slate-500 mb-4">Biomass index vs optimal curve</p>
                    <div className="h-52">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={result.growthStageProjection} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                          <defs>
                            <linearGradient id="biomassGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#16a34a" stopOpacity={0.35} />
                              <stop offset="95%" stopColor="#16a34a" stopOpacity={0.03} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis dataKey="stage" tick={{ fontSize: 10, fill: '#475569' }} />
                          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} domain={[0, 105]} />
                          <Tooltip
                            contentStyle={{ borderRadius: '10px', border: '1px solid #d1fae5', fontSize: '12px' }}
                          />
                          <Area
                            type="monotone"
                            dataKey="biomassIndex"
                            name="Your Field"
                            stroke="#16a34a"
                            strokeWidth={2.5}
                            fill="url(#biomassGrad)"
                          />
                          <Area
                            type="monotone"
                            dataKey="optimalIndex"
                            name="Optimal Curve"
                            stroke="#94a3b8"
                            strokeDasharray="4 4"
                            strokeWidth={2}
                            fill="none"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Factor Scores */}
                <div className="agri-card p-6">
                  <h3 className="font-display text-base font-bold text-slate-900 mb-4">
                    Agronomic Factor Breakdown
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {result.factorScores.map((f) => {
                      const barColor =
                        f.status === 'Optimal'
                          ? 'bg-emerald-500'
                          : f.status === 'Moderate'
                            ? 'bg-amber-400'
                            : 'bg-red-400';
                      const pillColor =
                        f.status === 'Optimal'
                          ? 'bg-emerald-50 text-emerald-700'
                          : f.status === 'Moderate'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-red-50 text-red-700';

                      return (
                        <div key={f.factor} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-bold text-slate-800">{f.factor}</span>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${pillColor}`}>
                              {f.score}/100 · {f.status}
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-200/80 overflow-hidden mb-2">
                            <div
                              className={`h-full rounded-full ${barColor} transition-all duration-500`}
                              style={{ width: `${f.score}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 leading-snug">{f.note}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Actionable Tips */}
                <div className="agri-card p-6">
                  <h3 className="font-display text-base font-bold text-slate-900 mb-3">
                    Recommended Actions to Improve Yield
                  </h3>
                  <ul className="space-y-2.5">
                    {result.recommendations.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
