import { WeatherAdvisoryItem, WeatherData, WeatherForecastDay } from '../types';

function mapWmoCode(code: number): { condition: string; iconCode: WeatherForecastDay['iconCode'] } {
  if (code === 0) return { condition: 'Clear Sky', iconCode: 'sun' };
  if ([1, 2].includes(code)) return { condition: 'Partly Cloudy', iconCode: 'cloud-sun' };
  if (code === 3) return { condition: 'Overcast', iconCode: 'cloud' };
  if ([45, 48].includes(code)) return { condition: 'Foggy', iconCode: 'cloud' };
  if ([51, 53, 55, 56, 57].includes(code)) return { condition: 'Light Drizzle', iconCode: 'drizzle' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { condition: 'Rain Showers', iconCode: 'rain' };
  if ([95, 96, 99].includes(code)) return { condition: 'Thunderstorm', iconCode: 'storm' };
  return { condition: 'Mild & Cloudy', iconCode: 'cloud-sun' };
}

export function generateWeatherAdvisories(
  temp: number,
  humidity: number,
  windSpeed: number,
  rainNext3Days: number,
  uvIndex: number
): WeatherAdvisoryItem[] {
  const advisories: WeatherAdvisoryItem[] = [];

  // Irrigation
  if (rainNext3Days >= 18) {
    advisories.push({
      id: 'irrigation',
      category: 'Irrigation',
      severity: 'good',
      title: 'Pause Supplemental Irrigation',
      advice: `About ${rainNext3Days.toFixed(1)} mm of rain is expected over the next 3 days. Conserve water and prevent waterlogging by holding irrigation.`,
    });
  } else if (temp >= 31 && rainNext3Days < 4) {
    advisories.push({
      id: 'irrigation',
      category: 'Irrigation',
      severity: 'alert',
      title: 'Increase Moisture Support',
      advice: `Warm conditions (${Math.round(temp)}°C) with low rainfall expected. Schedule early-morning or evening drip/furrow irrigation to limit evaporation.`,
    });
  } else {
    advisories.push({
      id: 'irrigation',
      category: 'Irrigation',
      severity: 'good',
      title: 'Standard Irrigation Window',
      advice: `Moderate evapotranspiration expected. Follow your crop's regular soil-moisture irrigation schedule during cool morning hours.`,
    });
  }

  // Spraying window
  if (windSpeed > 18 || rainNext3Days > 12) {
    advisories.push({
      id: 'spraying',
      category: 'Spraying',
      severity: 'caution',
      title: 'Delay Foliar Spraying',
      advice:
        windSpeed > 18
          ? `Wind speed (${Math.round(windSpeed)} km/h) raises drift risk. Wait for calmer winds below 12–15 km/h before spraying nutrients or pesticides.`
          : `Upcoming rain may wash away foliar sprays. Postpone spraying until at least 6–8 dry hours are forecast.`,
    });
  } else {
    advisories.push({
      id: 'spraying',
      category: 'Spraying',
      severity: 'good',
      title: 'Favorable Spraying Conditions',
      advice: `Low wind (${Math.round(windSpeed)} km/h) and dry skies support effective foliar nutrient and crop-protection spraying between 6–9 AM.`,
    });
  }

  // Disease / Fungal Risk
  if (humidity >= 78 && temp >= 18 && temp <= 32) {
    advisories.push({
      id: 'disease',
      category: 'Disease Risk',
      severity: 'alert',
      title: 'Elevated Fungal & Blight Risk',
      advice: `High humidity (${Math.round(humidity)}%) with warm air accelerates powdery mildew, rust, and leaf blight. Scout lower canopies closely.`,
    });
  } else {
    advisories.push({
      id: 'disease',
      category: 'Disease Risk',
      severity: 'good',
      title: 'Low Disease Pressure',
      advice: `Current humidity (${Math.round(humidity)}%) is below critical fungal thresholds. Maintain good airflow between crop rows.`,
    });
  }

  // Heat / UV Stress
  if (temp >= 34 || uvIndex >= 8) {
    advisories.push({
      id: 'heat',
      category: 'Heat Stress',
      severity: 'alert',
      title: 'Protect Crops from Heat & UV Stress',
      advice: `High daytime heat (${Math.round(temp)}°C) / UV index (${uvIndex}). Apply organic mulch to cool roots and protect young seedlings.`,
    });
  } else {
    advisories.push({
      id: 'soil',
      category: 'Soil Protection',
      severity: 'good',
      title: 'Ideal Fieldwork & Mulching Weather',
      advice: `Balanced temperatures make this a great window for weeding, soil testing, inter-cultivation, and compost incorporation.`,
    });
  }

  // Harvest / Drying
  if (rainNext3Days < 3 && humidity < 68) {
    advisories.push({
      id: 'harvest',
      category: 'Harvest',
      severity: 'good',
      title: 'Good Harvesting & Sun-Drying Window',
      advice: 'Dry, low-humidity weather supports mature crop harvesting and safe post-harvest grain drying.',
    });
  }

  return advisories;
}

function buildDemoWeather(city: string, region = 'Demo Region'): WeatherData {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();
  const baseTemp = 28;

  const forecast: WeatherForecastDay[] = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const pattern = [
      { max: 29, min: 20, rain: 0, hum: 62, wind: 11, icon: 'sun' as const, cond: 'Clear Sky' },
      { max: 30, min: 21, rain: 1.5, hum: 68, wind: 13, icon: 'cloud-sun' as const, cond: 'Partly Cloudy' },
      { max: 27, min: 20, rain: 9.2, hum: 79, wind: 16, icon: 'rain' as const, cond: 'Rain Showers' },
      { max: 26, min: 19, rain: 4.0, hum: 76, wind: 14, icon: 'drizzle' as const, cond: 'Light Drizzle' },
      { max: 28, min: 19, rain: 0.5, hum: 65, wind: 10, icon: 'cloud-sun' as const, cond: 'Partly Cloudy' },
      { max: 31, min: 21, rain: 0, hum: 58, wind: 9, icon: 'sun' as const, cond: 'Clear Sky' },
      { max: 31, min: 22, rain: 0, hum: 55, wind: 12, icon: 'sun' as const, cond: 'Sunny & Warm' },
    ][i];

    return {
      date: d.toISOString().split('T')[0],
      dayName: i === 0 ? 'Today' : days[d.getDay()],
      tempMax: pattern.max,
      tempMin: pattern.min,
      rainfallMm: pattern.rain,
      humidity: pattern.hum,
      windKph: pattern.wind,
      condition: pattern.cond,
      iconCode: pattern.icon,
    };
  });

  const rainNext3 = forecast.slice(0, 3).reduce((acc, d) => acc + d.rainfallMm, 0);

  return {
    locationName: city,
    region,
    latitude: 18.5204,
    longitude: 73.8567,
    current: {
      temperature: baseTemp,
      feelsLike: 30,
      humidity: 66,
      windSpeed: 12,
      precipitation: 0,
      pressure: 1012,
      uvIndex: 6,
      condition: 'Partly Cloudy',
      iconCode: 'cloud-sun',
    },
    forecast,
    advisories: generateWeatherAdvisories(baseTemp, 66, 12, rainNext3, 6),
    sourceMode: 'demo',
    disclaimer:
      'Live weather service could not be reached. Displaying clearly labeled Demo Weather Data for preview.',
    updatedAt: new Date().toISOString(),
  };
}

export async function fetchWeatherByCoords(
  lat: number,
  lon: number,
  locationName: string,
  region = ''
): Promise<WeatherData> {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,pressure_msl,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max,wind_speed_10m_max,relative_humidity_2m_mean` +
      `&timezone=auto&forecast_days=7`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather API failed');
    const data = await res.json();

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentMapped = mapWmoCode(data.current.weather_code);

    const forecast: WeatherForecastDay[] = data.daily.time.map((dateStr: string, idx: number) => {
      const mapped = mapWmoCode(data.daily.weather_code[idx]);
      const d = new Date(dateStr + 'T12:00:00');
      return {
        date: dateStr,
        dayName: idx === 0 ? 'Today' : days[d.getDay()],
        tempMax: Math.round(data.daily.temperature_2m_max[idx]),
        tempMin: Math.round(data.daily.temperature_2m_min[idx]),
        rainfallMm: Number((data.daily.precipitation_sum[idx] ?? 0).toFixed(1)),
        humidity: Math.round(data.daily.relative_humidity_2m_mean?.[idx] ?? data.current.relative_humidity_2m),
        windKph: Math.round(data.daily.wind_speed_10m_max?.[idx] ?? data.current.wind_speed_10m),
        condition: mapped.condition,
        iconCode: mapped.iconCode,
      };
    });

    const uvToday = Math.round(data.daily.uv_index_max?.[0] ?? 5);
    const rainNext3 = forecast.slice(0, 3).reduce((acc, d) => acc + d.rainfallMm, 0);

    return {
      locationName,
      region: region || `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`,
      latitude: lat,
      longitude: lon,
      current: {
        temperature: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: Math.round(data.current.relative_humidity_2m),
        windSpeed: Math.round(data.current.wind_speed_10m),
        precipitation: Number((data.current.precipitation ?? 0).toFixed(1)),
        pressure: Math.round(data.current.pressure_msl ?? 1013),
        uvIndex: uvToday,
        condition: currentMapped.condition,
        iconCode: currentMapped.iconCode,
      },
      forecast,
      advisories: generateWeatherAdvisories(
        data.current.temperature_2m,
        data.current.relative_humidity_2m,
        data.current.wind_speed_10m,
        rainNext3,
        uvToday
      ),
      sourceMode: 'live_weather',
      updatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn('[AgriPredict Weather] Using demo fallback:', err);
    return buildDemoWeather(locationName, region || 'Sample Region');
  }
}

export async function fetchWeatherByCity(cityQuery: string): Promise<WeatherData> {
  const cleaned = cityQuery.trim() || 'Pune';
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleaned)}&count=1&language=en&format=json`
    );
    if (!geoRes.ok) throw new Error('Geocoding API failed');
    const geo = await geoRes.json();
    const first = geo?.results?.[0];
    if (!first) {
      throw new Error('City not found');
    }
    const region = [first.admin1, first.country].filter(Boolean).join(', ');
    return fetchWeatherByCoords(first.latitude, first.longitude, first.name, region);
  } catch (err) {
    console.warn('[AgriPredict Geocoding] Using demo weather:', err);
    return buildDemoWeather(cleaned, 'Demo Mode Preview');
  }
}
