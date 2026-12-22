import React from 'react';

interface SliderFieldProps {
  label: string;
  unit?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  hint?: string;
  onChange: (val: number) => void;
}

export const SliderField: React.FC<SliderFieldProps> = ({
  label,
  unit,
  value,
  min,
  max,
  step = 1,
  hint,
  onChange,
}) => {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-700">
          {label}
          {unit && <span className="text-slate-400 font-medium ml-1">({unit})</span>}
        </label>
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            if (!Number.isNaN(parsed)) {
              onChange(parsed);
            }
          }}
          className="w-20 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1 text-right text-xs font-semibold text-emerald-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
        />
      </div>
      <input
        type="range"
        className="agri-slider w-full"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
      <div className="flex items-center justify-between text-[10px] text-slate-400">
        <span>{min}</span>
        {hint && <span className="text-emerald-700/80 font-medium">{hint}</span>}
        <span>{max}</span>
      </div>
    </div>
  );
};
