import React from 'react';
import { Sprout } from 'lucide-react';

interface BrandLogoProps {
  dark?: boolean;
  compact?: boolean;
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  dark = false,
  compact = false,
  showTagline = false,
}) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 text-white shadow-md shadow-emerald-600/25">
        <Sprout className="w-5 h-5" strokeWidth={2.4} />
        <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div
            className={`font-display text-lg font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            AgriPredict{' '}
            <span className={dark ? 'text-emerald-300' : 'text-emerald-600'}>AI</span>
          </div>
          {showTagline && (
            <p
              className={`text-[11px] font-medium ${
                dark ? 'text-emerald-100/80' : 'text-slate-500'
              }`}
            >
              Smart Farming, Better Harvest
            </p>
          )}
        </div>
      )}
    </div>
  );
};
