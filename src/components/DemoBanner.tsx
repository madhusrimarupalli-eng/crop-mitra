import React from 'react';
import { FlaskConical, CheckCircle2, CloudRain } from 'lucide-react';
import { SourceMode } from '../types';

interface DemoBannerProps {
  sourceMode?: SourceMode;
  message?: string;
  compact?: boolean;
}

export const ModeBadge: React.FC<{ mode: SourceMode }> = ({ mode }) => {
  if (mode === 'live_ml') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Live ML Model
      </span>
    );
  }
  if (mode === 'live_weather') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-1 text-[11px] font-semibold text-sky-800 border border-sky-200">
        <CloudRain className="w-3.5 h-3.5" />
        Live Weather
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800 border border-amber-200">
      <FlaskConical className="w-3.5 h-3.5" />
      Demo Simulation
    </span>
  );
};

export const DemoBanner: React.FC<DemoBannerProps> = ({
  sourceMode = 'demo',
  message,
  compact = false,
}) => {
  const isLive = sourceMode === 'live_ml' || sourceMode === 'live_weather';

  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border ${
        compact ? 'px-3.5 py-2.5' : 'px-4 py-3.5'
      } ${
        isLive
          ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
          : 'border-amber-200 bg-amber-50/80 text-amber-900'
      }`}
    >
      {isLive ? (
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
      ) : (
        <FlaskConical className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
      )}
      <div className="text-xs leading-relaxed">
        <span className="font-bold mr-1.5">
          {sourceMode === 'live_ml'
            ? 'Connected ML API:'
            : sourceMode === 'live_weather'
              ? 'Live Open-Meteo Feed:'
              : 'Demo Simulation Mode:'}
        </span>
        <span>
          {message ||
            (isLive
              ? 'Showing live data returned from the connected endpoint.'
              : 'Live AI/ML models are not connected yet. Outputs below use reference agronomic formulas and are clearly labeled as demo results until VITE_ML_API_URL is configured.')}
        </span>
      </div>
    </div>
  );
};
