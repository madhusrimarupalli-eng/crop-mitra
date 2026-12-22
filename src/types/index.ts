export type PredictionType = 'yield' | 'crop_recommendation' | 'fertilizer' | 'weather';

export type SourceMode = 'demo' | 'live_ml' | 'live_weather';

export type SoilType =
  | 'Loamy'
  | 'Clay'
  | 'Sandy'
  | 'Silt'
  | 'Black Cotton'
  | 'Red Laterite'
  | 'Alluvial';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  farm_name: string;
  location: string;
  farm_size: number;
  farm_size_unit: 'hectares' | 'acres';
  primary_soil_type: SoilType;
  primary_crops: string[];
  preferred_units: 'metric' | 'imperial';
  created_at: string;
  updated_at: string;
}

export interface PredictionRecord {
  id: string;
  user_id: string;
  type: PredictionType;
  title: string;
  summary: string;
  crop_name: string | null;
  primary_metric: string | null;
  inputs: Record<string, unknown>;
  result: Record<string, unknown>;
  source_mode: SourceMode;
  created_at: string;
}

// 1. Crop Yield Prediction
export interface YieldInput {
  cropName: string;
  soilType: SoilType;
  nitrogen: number; // kg/ha
  phosphorus: number; // kg/ha
  potassium: number; // kg/ha
  temperature: number; // °C
  rainfall: number; // mm
  humidity: number; // %
  ph: number;
  areaHectares: number;
}

export interface FactorScore {
  factor: string;
  score: number; // 0-100
  status: 'Optimal' | 'Moderate' | 'Suboptimal';
  note: string;
}

export interface YieldComparisonPoint {
  label: string;
  yield: number;
  fill: string;
}

export interface YieldResult {
  predictedYield: number; // t/ha
  totalHarvest: number; // tonnes
  regionalAverage: number; // t/ha
  optimalPotential: number; // t/ha
  confidenceRange: { low: number; high: number };
  rating: 'Excellent' | 'Good' | 'Average' | 'Below Average';
  percentVsAverage: number;
  factorScores: FactorScore[];
  comparisonData: YieldComparisonPoint[];
  growthStageProjection: { stage: string; biomassIndex: number; optimalIndex: number }[];
  recommendations: string[];
  sourceMode: 'demo' | 'live_ml';
  modelLabel: string;
  disclaimer: string;
  timestamp: string;
}

// 2. Crop Recommendation
export interface CropRecInput {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  rainfall: number;
  temperature: number;
  humidity: number;
  soilType: SoilType;
}

export interface CropRecommendationItem {
  rank: 1 | 2 | 3;
  cropName: string;
  season: string;
  suitabilityScore: number; // 0-100
  expectedYieldRange: string;
  growingDuration: string;
  waterRequirement: 'Low' | 'Moderate' | 'High';
  idealPH: string;
  reasons: string[];
  keyBenefits: string[];
  radarProfile: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    ph: number;
    rainfall: number;
    temperature: number;
  };
}

export interface CropRecResult {
  topCrops: CropRecommendationItem[];
  soilHealthSummary: string;
  soilProfileNormalized: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    ph: number;
    rainfall: number;
    temperature: number;
  };
  sourceMode: 'demo' | 'live_ml';
  modelLabel: string;
  disclaimer: string;
  timestamp: string;
}

// 3. Fertilizer Recommendation
export interface FertilizerInput {
  cropName: string;
  soilType: SoilType;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  areaHectares: number;
}

export interface NutrientAnalysis {
  nutrient: 'Nitrogen (N)' | 'Phosphorus (P)' | 'Potassium (K)';
  symbol: 'N' | 'P' | 'K';
  current: number;
  target: number;
  difference: number; // current - target
  status: 'Deficient' | 'Optimal' | 'Excess';
  advice: string;
}

export interface FertilizerSuggestion {
  name: string;
  type: 'Synthetic' | 'Organic' | 'Soil Amendment' | 'Micronutrient';
  purpose: string;
  dosagePerHa: number; // kg/ha
  totalDosage: number; // kg for farm area
  timing: string;
  applicationMethod: string;
  priority: 'High' | 'Medium' | 'Optional';
}

export interface FertilizerResult {
  cropName: string;
  soilPHStatus: 'Acidic' | 'Optimal' | 'Alkaline';
  phAdjustmentAdvice: string;
  nutrientAnalysis: NutrientAnalysis[];
  suggestions: FertilizerSuggestion[];
  organicAlternatives: string[];
  schedule: { stage: string; action: string; focus: string }[];
  overallHealthScore: number;
  sourceMode: 'demo' | 'live_ml';
  modelLabel: string;
  disclaimer: string;
  timestamp: string;
}

// 4. Weather Advisory
export interface WeatherForecastDay {
  date: string;
  dayName: string;
  tempMax: number;
  tempMin: number;
  rainfallMm: number;
  humidity: number;
  windKph: number;
  condition: string;
  iconCode: 'sun' | 'cloud-sun' | 'cloud' | 'rain' | 'storm' | 'drizzle';
}

export interface WeatherAdvisoryItem {
  id: string;
  category: 'Irrigation' | 'Spraying' | 'Disease Risk' | 'Soil Protection' | 'Harvest' | 'Heat Stress';
  severity: 'good' | 'caution' | 'alert';
  title: string;
  advice: string;
}

export interface WeatherData {
  locationName: string;
  region: string;
  latitude: number;
  longitude: number;
  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
    pressure: number;
    uvIndex: number;
    condition: string;
    iconCode: 'sun' | 'cloud-sun' | 'cloud' | 'rain' | 'storm' | 'drizzle';
  };
  forecast: WeatherForecastDay[];
  advisories: WeatherAdvisoryItem[];
  sourceMode: 'live_weather' | 'demo';
  disclaimer?: string;
  updatedAt: string;
}
