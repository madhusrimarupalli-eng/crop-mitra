import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Trash2,
  Eye,
  Download,
  X,
  History,
  RotateCcw,
  TrendingUp,
  Sprout,
  FlaskConical,
  CloudSun,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { DemoBanner, ModeBadge } from '../components/DemoBanner';
import {
  deletePrediction,
  listPredictions,
  resetLocalDemoPredictions,
} from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PredictionRecord, PredictionType } from '../types';

const FILTER_TABS: { key: 'all' | PredictionType; label: string }[] = [
  { key: 'all', label: 'All Records' },
  { key: 'yield', label: 'Yield Prediction' },
  { key: 'crop_recommendation', label: 'Crop Advisor' },
  { key: 'fertilizer', label: 'Fertilizer' },
  { key: 'weather', label: 'Weather' },
];

const TYPE_STYLE: Record<PredictionType, { label: string; pill: string; icon: React.ElementType }> = {
  yield: { label: 'Yield', pill: 'bg-emerald-100 text-emerald-800', icon: TrendingUp },
  crop_recommendation: { label: 'Crop Rec', pill: 'bg-teal-100 text-teal-800', icon: Sprout },
  fertilizer: { label: 'Fertilizer', pill: 'bg-amber-100 text-amber-800', icon: FlaskConical },
  weather: { label: 'Weather', pill: 'bg-sky-100 text-sky-800', icon: CloudSun },
};

export const HistoryPage: React.FC = () => {
  const { user, isSupabaseReady } = useAuth();
  const { showToast } = useToast();

  const [records, setRecords] = useState<PredictionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | PredictionType>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PredictionRecord | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      try {
        const data = await listPredictions(user.id);
        if (active) setRecords(data);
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
  }, [user]);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (filter !== 'all' && r.type !== filter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        (r.crop_name || '').toLowerCase().includes(q)
      );
    });
  }, [records, filter, search]);

  const handleDelete = async (record: PredictionRecord) => {
    if (!user) return;
    if (!window.confirm(`Delete "${record.title}" from your history?`)) return;
    try {
      await deletePrediction(record.id, user.id);
      setRecords((prev) => prev.filter((r) => r.id !== record.id));
      if (selected?.id === record.id) setSelected(null);
      showToast('Record removed', 'Prediction deleted from history.', 'info');
    } catch (err) {
      showToast('Delete failed', err instanceof Error ? err.message : 'Please try again.', 'error');
    }
  };

  const handleExportCsv = () => {
    if (!filtered.length) return;
    const header = ['Date', 'Type', 'Title', 'Crop', 'Primary Metric', 'Source Mode', 'Summary'];
    const rows = filtered.map((r) => [
      new Date(r.created_at).toISOString(),
      r.type,
      `"${r.title.replace(/"/g, '""')}"`,
      r.crop_name || '',
      `"${(r.primary_metric || '').replace(/"/g, '""')}"`,
      r.source_mode,
      `"${r.summary.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agripredict-history.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported CSV', `${filtered.length} records downloaded.`);
  };

  const handleResetDemo = () => {
    if (!user) return;
    const seeded = resetLocalDemoPredictions(user.id);
    setRecords(seeded);
    showToast('Demo history restored', 'Sample predictions have been reloaded.', 'info');
  };

  return (
    <AppShell
      title="Prediction History"
      subtitle="Review, filter, inspect, and export your saved predictions and recommendations"
      headerAction={
        <button
          onClick={handleExportCsv}
          disabled={!filtered.length}
          className="agri-btn-secondary py-2 px-3.5 text-xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export CSV</span>
        </button>
      }
    >
      <div className="space-y-6">
        <DemoBanner
          compact
          sourceMode={isSupabaseReady && !user?.isDemo ? 'live_ml' : 'demo'}
          message={
            isSupabaseReady && !user?.isDemo
              ? 'Records below are synced with your Supabase Postgres database with Row Level Security.'
              : 'Showing records saved in Local Demo Storage on this browser. Connect Supabase (.env) for cloud persistence.'
          }
        />

        {/* Controls */}
        <div className="agri-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by crop, title, or summary..."
                className="agri-input pl-10"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>
                Showing <strong className="text-slate-800">{filtered.length}</strong> of{' '}
                {records.length}
              </span>
              {user?.isDemo && (
                <button
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium hover:bg-slate-50"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reload Samples
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTER_TABS.map((t) => {
              const active = filter === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setFilter(t.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table / Cards */}
        <div className="agri-card overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-400">Loading history...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center">
              <History className="w-10 h-10 text-emerald-400 mb-3" />
              <h3 className="font-display text-lg font-bold text-slate-900">
                No matching records found
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Try clearing your filter or run a new crop yield, crop recommendation, or
                fertilizer analysis.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5 justify-center">
                <Link to="/yield-prediction" className="agri-btn-primary py-2 text-xs">
                  Predict Yield
                </Link>
                <Link to="/crop-recommendation" className="agri-btn-secondary py-2 text-xs">
                  Recommend Crops
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Type</th>
                    <th className="py-3.5 px-5">Analysis</th>
                    <th className="py-3.5 px-5">Key Result</th>
                    <th className="py-3.5 px-5">Source</th>
                    <th className="py-3.5 px-5">Date</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((r) => {
                    const meta = TYPE_STYLE[r.type] || TYPE_STYLE.yield;
                    const Icon = meta.icon;
                    return (
                      <tr key={r.id} className="hover:bg-emerald-50/30 transition-colors">
                        <td className="py-4 px-5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.pill}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-4 px-5 min-w-[220px]">
                          <p className="font-semibold text-slate-900">{r.title}</p>
                          <p className="text-xs text-slate-500 truncate max-w-md">{r.summary}</p>
                        </td>
                        <td className="py-4 px-5 whitespace-nowrap">
                          <span className="font-bold text-emerald-700">
                            {r.primary_metric || '—'}
                          </span>
                        </td>
                        <td className="py-4 px-5 whitespace-nowrap">
                          <ModeBadge mode={r.source_mode} />
                        </td>
                        <td className="py-4 px-5 whitespace-nowrap text-xs text-slate-500">
                          {new Date(r.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-5 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => setSelected(r)}
                              className="p-2 rounded-lg text-slate-500 hover:bg-emerald-100 hover:text-emerald-800 transition-colors"
                              title="View details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(r)}
                              className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-emerald-100 p-6 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <ModeBadge mode={selected.source_mode} />
                  <span className="text-xs text-slate-400">
                    {new Date(selected.created_at).toLocaleString()}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">{selected.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{selected.summary}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Submitted Inputs
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {Object.entries(selected.inputs || {}).map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        {k.replace(/([A-Z])/g, ' $1')}
                      </p>
                      <p className="text-xs font-bold text-slate-800 mt-0.5 truncate">
                        {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Stored Result Summary
                </h4>
                <pre className="rounded-2xl bg-slate-900 text-emerald-100 p-4 text-[11px] overflow-x-auto leading-relaxed">
                  {JSON.stringify(selected.result, null, 2)}
                </pre>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
              <button
                onClick={() => handleDelete(selected)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Record
              </button>
              <button onClick={() => setSelected(null)} className="agri-btn-primary py-2 text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
