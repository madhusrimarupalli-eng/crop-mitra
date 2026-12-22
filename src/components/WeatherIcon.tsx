import React from 'react';
import { Sun, CloudSun, Cloud, CloudRain, CloudLightning, CloudDrizzle } from 'lucide-react';
import { WeatherForecastDay } from '../types';

export const WeatherIcon: React.FC<{
  code: WeatherForecastDay['iconCode'];
  className?: string;
}> = ({ code, className = 'w-6 h-6' }) => {
  switch (code) {
    case 'sun':
      return <Sun className={`${className} text-amber-500`} />;
    case 'cloud-sun':
      return <CloudSun className={`${className} text-amber-500`} />;
    case 'cloud':
      return <Cloud className={`${className} text-slate-400`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-500`} />;
    case 'rain':
      return <CloudRain className={`${className} text-blue-600`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-indigo-600`} />;
    default:
      return <Sun className={`${className} text-amber-500`} />;
  }
};
