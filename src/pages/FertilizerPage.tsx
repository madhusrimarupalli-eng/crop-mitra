import React, { useState } from 'react';
import {
  FlaskConical,
  Loader2,
  BookmarkCheck,
  Leaf,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { DemoBanner, ModeBadge } from '../components/DemoBanner';
import { SliderField } from '../components/SliderField';
import { CROP_NAMES, SOIL_TYPES } from '../data/agronomyData';
import { recommendFertilizer } from '../services/mlApi';
import { savePrediction } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FertilizerInput, FertilizerResult, SoilType } from '../types';

export const FertilizerPage: React.FC = () => {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState<FertilizerInput>({
    cropName: 'Rice',
    soilType: (profile?.primary_soil_type as SoilType) || 'Alluvial',
    nitrogen: 60,
    phosphorus: 32,
    potassium: 36,
    ph: 5.4,
    areaHectares: profile?.farm_size || 3.0,
  });

  const [result, setResult] = useState<FertilizerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = <K extends keyof FertilizerInput>(key: K, val: FertilizerInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    try {
      const res = await recommendFertilizer(form);
      setResult(res);

      if (user) {
        await savePrediction({
          user_id: user.id,
          type: 'fertilizer',
          title: `${form.cropName} Fertilizer Plan`,
          summary: `${res.nutrientAnalysis.filter((n) => n.status === 'Deficient').map((n) => n.symbol).join(', ') || 'Balanced'} · ${res.suggestions[0]?.name || 'Maintenance plan'}`,
          crop_name: form.cropName,
          primary_metric: `Health ${res.overallHealthScore}/100`,
          inputs: form as unknown as Record<string, unknown>,
          result: res as unknown as Record<string, unknown>,
          source_mode: res.sourceMode,
        });
        setSaved(true);
        showToast('Fertilizer plan generated & saved', `Nutrient health score: ${res.overallHealthScore}/100`);
      }
    } catch (err) {
      showToast('Error', err instanceof Error ? err.message : 'Unable to analyze nutrients.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const chartData = result
    ? result.nutrientAnalysis.map((n) => ({
        name: n.nutrient,
        Current: n.current,
        Target: n.target,
      }))
    : [];

  return (
    <AppShell
      title="Fertilizer Recommendation"
      subtitle="Analyze soil NPK & pH deficits and get tailored dosage suggestions"
    >
      <div className="space-y-6">
        <DemoBanner sourceMode={result?.sourceMode || 'demo'} message={result?.disclaimer} />

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Form */}
          <form onSubmit={handleAnalyze} className="lg:col-span-4 agri-card p-6 space-y-5">
            <h2 className="font-display text-base font-bold text-slate-900">
              Soil Test Values
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <div>
                <label className="agri-label">Selected Crop</label>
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

            <div className="space-y-4 pt-3 border-t border-slate-100">
              <SliderField
                label="Current Nitrogen (N)"
                unit="kg/ha"
                min={0}
                max={180}
                value={form.nitrogen}
                onChange={(v) => update('nitrogen', v)}
              />
              <SliderField
                label="Current Phosphorus (P)"
                unit="kg/ha"
                min={0}
                max={110}
                value={form.phosphorus}
                onChange={(v) => update('phosphorus', v)}
              />
              <SliderField
                label="Current Potassium (K)"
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
                hint={form.ph < 6 ? 'Acidic' : form.ph > 7.5 ? 'Alkaline' : 'Balanced'}
                value={form.ph}
                onChange={(v) => update('ph', v)}
              />
            </div>

            <button type="submit" disabled={loading} className="agri-btn-primary w-full py-3">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing Soil Nutrients...
                </>
              ) : (
                <>
                  <FlaskConical className="w-4 h-4" />
                  Get Fertilizer Plan
                </>
              )}
            </button>
          </form>

          {/* Results */}
          <div className="lg:col-span-8 space-y-6">
            {!result ? (
              <div className="agri-card p-10 text-center flex flex-col items-center justify-center min-h-[420px]">
                <div className="h-16 w-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Precision Nutrient Guidance
                </h3>
                <p className="mt-2 text-sm text-slate-500 max-w-md">
                  Select your crop and enter current soil NPK + pH values to identify deficits, pH
                  adjustments, synthetic fertilizers, and organic alternatives.
                </p>
              </div>
            ) : (
              <>
                {/* Top Summary */}
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="agri-card p-5 sm:col-span-2 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold uppercase text-emerald-700">
                          {result.cropName} Nutrient Health
                        </span>
                        <ModeBadge mode={result.sourceMode} />
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed mt-1">
                        {result.phAdjustmentAdvice}
                      </p>
                      {saved && (
                        <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-emerald-700">
                          <BookmarkCheck className="w-3.5 h-3.5" />
                          Saved to history
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="agri-card p-5 bg-gradient-to-br from-emerald-700 to-green-600 text-white border-0 flex flex-col justify-center items-center text-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                      Balance Score
                    </span>
                    <span className="font-display text-4xl font-extrabold mt-1">
                      {result.overallHealthScore}
                    </span>
                    <span className="text-xs text-emerald-100">out of 100</span>
                  </div>
                </div>

                {/* NPK Comparison Chart */}
                <div className="agri-card p-6">
                  <h3 className="font-display text-base font-bold text-slate-900 mb-1">
                    Current Soil vs Target NPK ({result.cropName})
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">Measured in kg/ha</p>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                        <Tooltip
                          contentStyle={{ borderRadius: '10px', border: '1px solid #d1fae5', fontSize: '12px' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Bar dataKey="Current" name="Your Soil (kg/ha)" fill="#22c55e" radius={[6, 6, 0, 0]} maxBarSize={48} />
                        <Bar dataKey="Target" name="Crop Target (kg/ha)" fill="#0f766e" radius={[6, 6, 0, 0]} maxBarSize={48} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Nutrient status cards */}
                  <div className="grid sm:grid-cols-3 gap-3 mt-5">
                    {result.nutrientAnalysis.map((n) => {
                      const pill =
                        n.status === 'Optimal'
                          ? 'bg-emerald-100 text-emerald-800'
                          : n.status === 'Deficient'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800';
                      const Icon = n.status === 'Optimal' ? CheckCircle2 : AlertTriangle;
                      return (
                        <div key={n.symbol} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-slate-800">{n.nutrient}</span>
                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${pill}`}>
                              <Icon className="w-3 h-3" />
                              {n.status}
                            </span>
                          </div>
                          <p className="text-sm font-extrabold text-slate-900">
                            {n.current} / {n.target} <span className="text-[11px] font-normal text-slate-500">kg/ha</span>
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1">{n.advice}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Fertilizer Suggestions */}
                <div className="agri-card p-6">
                  <h3 className="font-display text-base font-bold text-slate-900 mb-4">
                    Recommended Fertilizers & Amendments
                  </h3>
                  <div className="space-y-3.5">
                    {result.suggestions.map((item) => (
                      <div
                        key={item.name}
                        className="rounded-2xl border border-emerald-100 bg-white p-4 hover:border-emerald-300 transition-colors"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-display text-sm font-bold text-slate-900">
                                {item.name}
                              </h4>
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                {item.type}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  item.priority === 'High'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : item.priority === 'Medium'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {item.priority} Priority
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">{item.purpose}</p>
                          </div>

                          <div className="text-right shrink-0 rounded-xl bg-emerald-50 px-3 py-2 border border-emerald-100">
                            <p className="text-[10px] font-semibold uppercase text-emerald-700">
                              Dosage
                            </p>
                            <p className="text-sm font-extrabold text-emerald-900">
                              {item.dosagePerHa} kg/ha
                            </p>
                            <p className="text-[10px] text-emerald-700">
                              Total: {item.totalDosage} kg ({form.areaHectares} ha)
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-slate-100 grid sm:grid-cols-2 gap-2 text-xs text-slate-600">
                          <div>
                            <span className="font-semibold text-slate-800">Timing: </span>
                            {item.timing}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-800">Method: </span>
                            {item.applicationMethod}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Schedule + Organic */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="agri-card p-6">
                    <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
                      <Calendar className="w-4 h-4 text-emerald-600" />
                      Application Schedule
                    </h3>
                    <div className="space-y-3">
                      {result.schedule.map((step, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className="h-6 w-6 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                              {i + 1}
                            </div>
                            {i < result.schedule.length - 1 && (
                              <div className="w-0.5 flex-1 bg-emerald-200 my-1" />
                            )}
                          </div>
                          <div className="pb-3">
                            <p className="text-xs font-bold text-slate-900">{step.stage}</p>
                            <p className="text-xs text-slate-600 mt-0.5">{step.action}</p>
                            <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-700">
                              Focus: {step.focus}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="agri-card p-6 bg-emerald-50/50 border-emerald-200/70">
                    <h3 className="font-display text-sm font-bold text-emerald-900 flex items-center gap-2 mb-4">
                      <Leaf className="w-4 h-4 text-emerald-600" />
                      Organic & Sustainable Options
                    </h3>
                    <ul className="space-y-2.5">
                      {result.organicAlternatives.map((alt, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{alt}</span>
                        </li>
                      ))}
                    </ul>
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
