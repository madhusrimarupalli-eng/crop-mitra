import { CROP_DATABASE, getCropByName } from '../data/agronomyData';
import {
  CropRecInput,
  CropRecResult,
  CropRecommendationItem,
  FactorScore,
  FertilizerInput,
  FertilizerResult,
  FertilizerSuggestion,
  NutrientAnalysis,
  YieldInput,
  YieldResult,
} from '../types';

/**
 * ============================================================================
 * AgriPredict AI — ML Model Integration Layer
 * ============================================================================
 * When `VITE_ML_API_URL` is configured, requests are sent to your real ML backend
 * (e.g., FastAPI / Flask / scikit-learn / XGBoost / TensorFlow Serving):
 *   - POST {VITE_ML_API_URL}/predict-yield
 *   - POST {VITE_ML_API_URL}/recommend-crops
 *   - POST {VITE_ML_API_URL}/recommend-fertilizer
 *
 * When not configured, the service runs deterministic, agronomically grounded
 * DEMO SIMULATIONS and explicitly tags every result with `sourceMode: 'demo'`
 * so demo outputs are never misrepresented as live AI predictions.
 */

const ML_API_URL = (import.meta.env.VITE_ML_API_URL as string | undefined)?.replace(/\/$/, '') || '';

export const isLiveMLConfigured = Boolean(ML_API_URL && ML_API_URL.startsWith('http'));

const DEMO_DISCLAIMER =
  'Demo Simulation Result — Live ML model API is not connected yet. Values are calculated from reference agronomic ranges for demonstration purposes. Set VITE_ML_API_URL to connect your trained model.';

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

const rangeScore = (value: number, min: number, max: number, softness: number): number => {
  if (value >= min && value <= max) return 100;
  const dist = value < min ? min - value : value - max;
  return Math.round(clamp(100 - (dist / softness) * 100, 15, 98));
};

const targetScore = (value: number, ideal: number, tolerance: number): number => {
  const diff = Math.abs(value - ideal);
  return Math.round(clamp(100 - (diff / tolerance) * 65, 18, 100));
};

const statusFromScore = (score: number): 'Optimal' | 'Moderate' | 'Suboptimal' => {
  if (score >= 78) return 'Optimal';
  if (score >= 52) return 'Moderate';
  return 'Suboptimal';
};

async function postToML<T>(endpoint: string, payload: unknown): Promise<T> {
  const res = await fetch(`${ML_API_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`ML API responded with status ${res.status}`);
  }
  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// 1. CROP YIELD PREDICTION
// ---------------------------------------------------------------------------
export async function predictCropYield(input: YieldInput): Promise<YieldResult> {
  if (isLiveMLConfigured) {
    try {
      const apiResult = await postToML<YieldResult>('/predict-yield', input);
      return {
        ...apiResult,
        sourceMode: 'live_ml',
        modelLabel: apiResult.modelLabel || 'Connected ML API',
        disclaimer: apiResult.disclaimer || 'Prediction returned by live ML model endpoint.',
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.warn('[AgriPredict ML] Falling back to demo simulation:', err);
    }
  }

  // Slight delay for natural UI feedback
  await new Promise((r) => setTimeout(r, 450));

  const crop = getCropByName(input.cropName);

  const nScore = targetScore(input.nitrogen, crop.idealN, Math.max(crop.idealN * 0.85, 55));
  const pScore = targetScore(input.phosphorus, crop.idealP, Math.max(crop.idealP * 0.9, 38));
  const kScore = targetScore(input.potassium, crop.idealK, Math.max(crop.idealK * 0.9, 38));
  const npkScore = Math.round(nScore * 0.45 + pScore * 0.28 + kScore * 0.27);

  const tempScore = rangeScore(input.temperature, crop.idealTemp[0], crop.idealTemp[1], 14);
  const rainScore = rangeScore(input.rainfall, crop.idealRainfall[0], crop.idealRainfall[1], 140);
  const humScore = rangeScore(input.humidity, crop.idealHumidity[0], crop.idealHumidity[1], 38);
  const phScore = rangeScore(input.ph, crop.idealPH[0], crop.idealPH[1], 2.2);
  const soilMatch = crop.preferredSoils.includes(input.soilType) ? 95 : 68;

  const composite =
    npkScore * 0.34 +
    rainScore * 0.2 +
    tempScore * 0.16 +
    phScore * 0.12 +
    humScore * 0.08 +
    soilMatch * 0.1;

  // Map composite (0–100) into realistic yield band between 0.52× baseYield and 1.02× optimalYield
  const normalized = clamp((composite - 25) / 72, 0, 1);
  const predictedYieldRaw =
    crop.baseYield * 0.55 + normalized * (crop.optimalYield * 0.98 - crop.baseYield * 0.55);
  const predictedYield = Number(predictedYieldRaw.toFixed(2));
  const totalHarvest = Number((predictedYield * Math.max(input.areaHectares, 0.1)).toFixed(2));
  const percentVsAverage = Number((((predictedYield - crop.baseYield) / crop.baseYield) * 100).toFixed(1));

  const rating: YieldResult['rating'] =
    composite >= 82
      ? 'Excellent'
      : composite >= 68
        ? 'Good'
        : composite >= 52
          ? 'Average'
          : 'Below Average';

  const factorScores: FactorScore[] = [
    {
      factor: 'NPK Balance',
      score: npkScore,
      status: statusFromScore(npkScore),
      note:
        npkScore >= 78
          ? `Well aligned with ${crop.name}'s target (${crop.idealN}-${crop.idealP}-${crop.idealK} kg/ha).`
          : `Gap detected vs target NPK (${crop.idealN}-${crop.idealP}-${crop.idealK} kg/ha).`,
    },
    {
      factor: 'Rainfall / Moisture',
      score: rainScore,
      status: statusFromScore(rainScore),
      note:
        input.rainfall < crop.idealRainfall[0]
          ? `Below ideal ${crop.idealRainfall[0]}–${crop.idealRainfall[1]} mm; plan supplemental irrigation.`
          : input.rainfall > crop.idealRainfall[1]
            ? `Above ideal range; ensure proper field drainage.`
            : `Inside optimal moisture band (${crop.idealRainfall[0]}–${crop.idealRainfall[1]} mm).`,
    },
    {
      factor: 'Temperature',
      score: tempScore,
      status: statusFromScore(tempScore),
      note: `Target growing temperature for ${crop.name}: ${crop.idealTemp[0]}–${crop.idealTemp[1]}°C.`,
    },
    {
      factor: 'Soil pH',
      score: phScore,
      status: statusFromScore(phScore),
      note: `Optimal pH window is ${crop.idealPH[0]}–${crop.idealPH[1]} (entered ${input.ph}).`,
    },
    {
      factor: 'Humidity',
      score: humScore,
      status: statusFromScore(humScore),
      note: `Preferred humidity is ${crop.idealHumidity[0]}–${crop.idealHumidity[1]}%.`,
    },
    {
      factor: 'Soil Type Fit',
      score: soilMatch,
      status: statusFromScore(soilMatch),
      note:
        soilMatch >= 85
          ? `${input.soilType} soil is well suited for ${crop.name}.`
          : `${crop.name} performs best in ${crop.preferredSoils.slice(0, 2).join(' or ')} soil.`,
    },
  ];

  const recommendations: string[] = [];
  if (input.nitrogen < crop.idealN * 0.85) {
    recommendations.push(
      `Boost nitrogen availability (~${Math.round(crop.idealN - input.nitrogen)} kg/ha deficit) using split Urea or compost applications.`
    );
  }
  if (input.phosphorus < crop.idealP * 0.85) {
    recommendations.push(
      `Apply basal phosphorus (e.g., DAP or SSP) to strengthen root development for ${crop.name}.`
    );
  }
  if (input.potassium < crop.idealK * 0.85) {
    recommendations.push(
      `Add potassium (MOP or organic ash) to improve grain/fruit quality and stress resilience.`
    );
  }
  if (input.ph < crop.idealPH[0]) {
    recommendations.push(
      `Soil is slightly acidic (${input.ph}). Incorporate agricultural lime to raise pH toward ${crop.idealPH[0]}–${crop.idealPH[1]}.`
    );
  } else if (input.ph > crop.idealPH[1]) {
    recommendations.push(
      `Soil is alkaline (${input.ph}). Add organic matter or gypsum to improve micronutrient uptake.`
    );
  }
  if (input.rainfall < crop.idealRainfall[0]) {
    recommendations.push(
      `Schedule drip or furrow irrigation during flowering/grain-filling stages to compensate for low rainfall.`
    );
  } else if (input.rainfall > crop.idealRainfall[1]) {
    recommendations.push(
      `Maintain drainage channels to avoid waterlogging and root disease during heavy rain.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      `Conditions are strongly aligned for ${crop.name}. Focus on timely weeding, balanced top-dressing, and pest scouting.`
    );
  }

  const ratio = predictedYield / crop.optimalYield;
  const growthStageProjection = [
    { stage: 'Germination', biomassIndex: Math.round(18 * (0.85 + ratio * 0.15)), optimalIndex: 20 },
    { stage: 'Vegetative', biomassIndex: Math.round(45 * (0.75 + ratio * 0.25)), optimalIndex: 48 },
    { stage: 'Flowering', biomassIndex: Math.round(72 * (0.7 + ratio * 0.3)), optimalIndex: 76 },
    { stage: 'Grain Fill', biomassIndex: Math.round(92 * (0.65 + ratio * 0.35)), optimalIndex: 94 },
    { stage: 'Harvest', biomassIndex: Math.round(100 * ratio), optimalIndex: 100 },
  ];

  return {
    predictedYield,
    totalHarvest,
    regionalAverage: crop.baseYield,
    optimalPotential: crop.optimalYield,
    confidenceRange: {
      low: Number((predictedYield * 0.91).toFixed(2)),
      high: Number((predictedYield * 1.09).toFixed(2)),
    },
    rating,
    percentVsAverage,
    factorScores,
    comparisonData: [
      { label: 'Regional Avg', yield: crop.baseYield, fill: '#94a3b8' },
      { label: 'Your Estimate', yield: predictedYield, fill: '#16a34a' },
      { label: 'Optimal Potential', yield: crop.optimalYield, fill: '#059669' },
    ],
    growthStageProjection,
    recommendations,
    sourceMode: 'demo',
    modelLabel: 'Demo Agronomic Simulation (v1)',
    disclaimer: DEMO_DISCLAIMER,
    timestamp: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// 2. CROP RECOMMENDATION (TOP 3)
// ---------------------------------------------------------------------------
export async function recommendCrops(input: CropRecInput): Promise<CropRecResult> {
  if (isLiveMLConfigured) {
    try {
      const apiResult = await postToML<CropRecResult>('/recommend-crops', input);
      return {
        ...apiResult,
        sourceMode: 'live_ml',
        modelLabel: apiResult.modelLabel || 'Connected ML API',
        disclaimer: apiResult.disclaimer || 'Recommendations returned by live ML model endpoint.',
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.warn('[AgriPredict ML] Falling back to demo simulation:', err);
    }
  }

  await new Promise((r) => setTimeout(r, 450));

  const scored = CROP_DATABASE.map((crop) => {
    const nS = targetScore(input.nitrogen, crop.idealN, Math.max(crop.idealN * 0.9, 60));
    const pS = targetScore(input.phosphorus, crop.idealP, Math.max(crop.idealP * 0.95, 42));
    const kS = targetScore(input.potassium, crop.idealK, Math.max(crop.idealK * 0.95, 42));
    const phS = rangeScore(input.ph, crop.idealPH[0], crop.idealPH[1], 2.0);
    const rainS = rangeScore(input.rainfall, crop.idealRainfall[0], crop.idealRainfall[1], 145);
    const tempS = rangeScore(input.temperature, crop.idealTemp[0], crop.idealTemp[1], 13);
    const humS = rangeScore(input.humidity, crop.idealHumidity[0], crop.idealHumidity[1], 36);
    const soilBonus = crop.preferredSoils.includes(input.soilType) ? 10 : -5;

    const total = Math.round(
      clamp(
        nS * 0.16 +
          pS * 0.12 +
          kS * 0.12 +
          phS * 0.18 +
          rainS * 0.18 +
          tempS * 0.16 +
          humS * 0.08 +
          soilBonus,
        28,
        97
      )
    );

    const reasons: string[] = [];
    if (tempS >= 80) {
      reasons.push(`Temperature (${input.temperature}°C) falls right inside ${crop.name}'s ideal ${crop.idealTemp[0]}–${crop.idealTemp[1]}°C range.`);
    } else {
      reasons.push(`Acceptable thermal compatibility for ${crop.season.toLowerCase()} planting.`);
    }
    if (rainS >= 80) {
      reasons.push(`Rainfall (${input.rainfall} mm) matches its ${crop.waterRequirement.toLowerCase()} moisture demand (${crop.idealRainfall[0]}–${crop.idealRainfall[1]} mm).`);
    }
    if (phS >= 80) {
      reasons.push(`Soil pH ${input.ph} suits its preferred ${crop.idealPH[0]}–${crop.idealPH[1]} band for strong nutrient absorption.`);
    }
    if (crop.preferredSoils.includes(input.soilType)) {
      reasons.push(`${input.soilType} soil supports healthy root anchorage and drainage for ${crop.name}.`);
    }
    if (reasons.length < 3) {
      reasons.push(`Your NPK balance (${input.nitrogen}-${input.phosphorus}-${input.potassium}) can be efficiently tailored to its target (${crop.idealN}-${crop.idealP}-${crop.idealK}).`);
    }

    return { crop, score: total, reasons: reasons.slice(0, 3) };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const normalize = (v: number, max: number) => Math.round(clamp((v / max) * 100, 10, 100));

  const topCrops: CropRecommendationItem[] = scored.map((entry, idx) => ({
    rank: (idx + 1) as 1 | 2 | 3,
    cropName: entry.crop.name,
    season: entry.crop.season,
    suitabilityScore: entry.score,
    expectedYieldRange: `${entry.crop.baseYield}–${entry.crop.optimalYield} t/ha`,
    growingDuration: entry.crop.growingDuration,
    waterRequirement: entry.crop.waterRequirement,
    idealPH: `${entry.crop.idealPH[0]}–${entry.crop.idealPH[1]}`,
    reasons: entry.reasons,
    keyBenefits: entry.crop.benefits,
    radarProfile: {
      nitrogen: normalize(entry.crop.idealN, 150),
      phosphorus: normalize(entry.crop.idealP, 90),
      potassium: normalize(entry.crop.idealK, 100),
      ph: normalize((entry.crop.idealPH[0] + entry.crop.idealPH[1]) / 2, 9),
      rainfall: normalize((entry.crop.idealRainfall[0] + entry.crop.idealRainfall[1]) / 2, 300),
      temperature: normalize((entry.crop.idealTemp[0] + entry.crop.idealTemp[1]) / 2, 40),
    },
  }));

  const soilHealthSummary =
    input.ph < 5.8
      ? 'Slightly acidic soil profile — prioritize acid-tolerant crops or apply lime before sowing.'
      : input.ph > 7.6
        ? 'Moderately alkaline soil profile — hardy cereals, pulses, or gypsum-amended beds perform best.'
        : input.rainfall >= 160
          ? 'Moisture-rich environment well suited for high-water cereals, plantations, and leafy crops.'
          : 'Balanced agronomic profile suitable for diversified cereals, oilseeds, and pulses.';

  return {
    topCrops,
    soilHealthSummary,
    soilProfileNormalized: {
      nitrogen: normalize(input.nitrogen, 150),
      phosphorus: normalize(input.phosphorus, 90),
      potassium: normalize(input.potassium, 100),
      ph: normalize(input.ph, 9),
      rainfall: normalize(input.rainfall, 300),
      temperature: normalize(input.temperature, 40),
    },
    sourceMode: 'demo',
    modelLabel: 'Demo Agronomic Matcher (v1)',
    disclaimer: DEMO_DISCLAIMER,
    timestamp: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// 3. FERTILIZER RECOMMENDATION
// ---------------------------------------------------------------------------
export async function recommendFertilizer(input: FertilizerInput): Promise<FertilizerResult> {
  if (isLiveMLConfigured) {
    try {
      const apiResult = await postToML<FertilizerResult>('/recommend-fertilizer', input);
      return {
        ...apiResult,
        sourceMode: 'live_ml',
        modelLabel: apiResult.modelLabel || 'Connected ML API',
        disclaimer: apiResult.disclaimer || 'Fertilizer plan returned by live ML model endpoint.',
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.warn('[AgriPredict ML] Falling back to demo simulation:', err);
    }
  }

  await new Promise((r) => setTimeout(r, 400));

  const crop = getCropByName(input.cropName);
  const area = Math.max(input.areaHectares, 0.1);

  const analyze = (
    nutrient: NutrientAnalysis['nutrient'],
    symbol: NutrientAnalysis['symbol'],
    current: number,
    target: number
  ): NutrientAnalysis => {
    const diff = current - target;
    const status: NutrientAnalysis['status'] =
      diff < -10 ? 'Deficient' : diff > 22 ? 'Excess' : 'Optimal';

    let advice = `Current ${symbol} is balanced for ${crop.name}.`;
    if (status === 'Deficient') {
      advice = `Shortfall of ${Math.abs(Math.round(diff))} kg/ha. Supplement to prevent stunted growth or yield loss.`;
    } else if (status === 'Excess') {
      advice = `Surplus of ${Math.round(diff)} kg/ha. Reduce ${symbol} fertilizer this cycle to save cost and avoid runoff.`;
    }
    return { nutrient, symbol, current, target, difference: Math.round(diff), status, advice };
  };

  const nAnalysis = analyze('Nitrogen (N)', 'N', input.nitrogen, crop.idealN);
  const pAnalysis = analyze('Phosphorus (P)', 'P', input.phosphorus, crop.idealP);
  const kAnalysis = analyze('Potassium (K)', 'K', input.potassium, crop.idealK);

  const suggestions: FertilizerSuggestion[] = [];

  if (nAnalysis.difference < -8) {
    const deficit = Math.abs(nAnalysis.difference);
    const ureaPerHa = Math.round(deficit / 0.46); // Urea = 46% N
    suggestions.push({
      name: 'Neem-Coated Urea (46-0-0)',
      type: 'Synthetic',
      purpose: `Corrects ~${deficit} kg/ha nitrogen deficit for leaf canopy and biomass growth.`,
      dosagePerHa: ureaPerHa,
      totalDosage: Math.round(ureaPerHa * area),
      timing: 'Split: 50% vegetative, 50% early flowering',
      applicationMethod: 'Side-dress along crop rows followed by light irrigation.',
      priority: 'High',
    });
  }

  if (pAnalysis.difference < -6) {
    const deficit = Math.abs(pAnalysis.difference);
    const dapPerHa = Math.round(deficit / 0.46); // DAP = 46% P2O5
    suggestions.push({
      name: 'DAP — Di-Ammonium Phosphate (18-46-0)',
      type: 'Synthetic',
      purpose: `Supplies ~${deficit} kg/ha phosphorus for strong root architecture and flowering.`,
      dosagePerHa: dapPerHa,
      totalDosage: Math.round(dapPerHa * area),
      timing: 'Basal (before or at sowing)',
      applicationMethod: 'Place 5 cm below/beside seed row and incorporate into soil.',
      priority: 'High',
    });
  }

  if (kAnalysis.difference < -6) {
    const deficit = Math.abs(kAnalysis.difference);
    const mopPerHa = Math.round(deficit / 0.6); // MOP = 60% K2O
    suggestions.push({
      name: 'MOP — Muriate of Potash (0-0-60)',
      type: 'Synthetic',
      purpose: `Replenishes ~${deficit} kg/ha potassium to boost drought tolerance & grain quality.`,
      dosagePerHa: mopPerHa,
      totalDosage: Math.round(mopPerHa * area),
      timing: 'Basal or early vegetative stage',
      applicationMethod: 'Broadcast evenly and mix into topsoil prior to watering.',
      priority: 'High',
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      name: 'Balanced NPK (19-19-19) Water-Soluble',
      type: 'Synthetic',
      purpose: 'Maintains already healthy nutrient levels during peak growth stages.',
      dosagePerHa: 25,
      totalDosage: Math.round(25 * area),
      timing: 'Foliar / fertigation during mid-season',
      applicationMethod: 'Dilute per label and spray early morning or via drip.',
      priority: 'Medium',
    });
  }

  // Soil pH amendment
  const soilPHStatus: FertilizerResult['soilPHStatus'] =
    input.ph < crop.idealPH[0]
      ? 'Acidic'
      : input.ph > crop.idealPH[1]
        ? 'Alkaline'
        : 'Optimal';

  let phAdjustmentAdvice = `Your soil pH (${input.ph}) sits well within ${crop.name}'s optimal range (${crop.idealPH[0]}–${crop.idealPH[1]}). No pH amendment needed.`;
  if (soilPHStatus === 'Acidic') {
    const limePerHa = input.ph < 5.2 ? 1200 : 650;
    phAdjustmentAdvice = `Soil pH (${input.ph}) is acidic for ${crop.name} (ideal ${crop.idealPH[0]}–${crop.idealPH[1]}). Applying agricultural lime unlocks locked phosphorus and reduces aluminum stress.`;
    suggestions.push({
      name: 'Agricultural Lime (Calcium Carbonate)',
      type: 'Soil Amendment',
      purpose: `Gradually raises soil pH toward ${crop.idealPH[0]}–${crop.idealPH[1]}.`,
      dosagePerHa: limePerHa,
      totalDosage: Math.round(limePerHa * area),
      timing: '2–4 weeks before planting',
      applicationMethod: 'Broadcast uniformly and plow into top 15 cm of soil.',
      priority: 'Medium',
    });
  } else if (soilPHStatus === 'Alkaline') {
    const gypsumPerHa = input.ph > 8.0 ? 800 : 450;
    phAdjustmentAdvice = `Soil pH (${input.ph}) is alkaline for ${crop.name} (ideal ${crop.idealPH[0]}–${crop.idealPH[1]}). Gypsum and organic compost improve iron/zinc availability.`;
    suggestions.push({
      name: 'Agricultural Gypsum / Elemental Sulfur',
      type: 'Soil Amendment',
      purpose: `Moderates alkaline soil (${input.ph}) and improves structure in ${input.soilType} soil.`,
      dosagePerHa: gypsumPerHa,
      totalDosage: Math.round(gypsumPerHa * area),
      timing: 'Pre-sowing land preparation',
      applicationMethod: 'Spread evenly and irrigate lightly to incorporate.',
      priority: 'Medium',
    });
  }

  // Always offer an organic soil booster
  suggestions.push({
    name: 'Vermicompost / Well-Rotted FYM',
    type: 'Organic',
    purpose: 'Improves soil microbial activity, water retention, and slow-release NPK buffering.',
    dosagePerHa: 1500,
    totalDosage: Math.round(1500 * area),
    timing: 'During final field preparation',
    applicationMethod: 'Mix deeply into topsoil 10–14 days before sowing.',
    priority: 'Optional',
  });

  const avgDeficitPenalty =
    (Math.abs(Math.min(nAnalysis.difference, 0)) / crop.idealN) * 30 +
    (Math.abs(Math.min(pAnalysis.difference, 0)) / crop.idealP) * 20 +
    (Math.abs(Math.min(kAnalysis.difference, 0)) / crop.idealK) * 20 +
    (soilPHStatus === 'Optimal' ? 0 : 12);

  const overallHealthScore = Math.round(clamp(100 - avgDeficitPenalty, 28, 98));

  return {
    cropName: crop.name,
    soilPHStatus,
    phAdjustmentAdvice,
    nutrientAnalysis: [nAnalysis, pAnalysis, kAnalysis],
    suggestions,
    organicAlternatives: [
      'Neem Cake (400–500 kg/ha) — slow-release nitrogen + natural soil pest deterrent.',
      'Bone Meal or Rock Phosphate — organic phosphorus substitute for basal dressing.',
      'Wood Ash or Seaweed Extract — rich in natural potassium and trace minerals.',
      'Rhizobium / Azospirillum Bio-fertilizer — boosts root nutrient fixation naturally.',
    ],
    schedule: [
      { stage: 'Land Prep (Day -14)', action: 'Apply Vermicompost/FYM and any pH amendment (lime/gypsum).', focus: 'Soil conditioning' },
      { stage: 'Basal (Sowing Day)', action: 'Incorporate DAP/MOP or organic phosphorus & potassium.', focus: 'Root vigor' },
      { stage: 'Vegetative (Day 25–35)', action: 'First split top-dressing of Neem-Coated Urea.', focus: 'Leaf canopy' },
      { stage: 'Flowering / Grain Fill', action: 'Final light nitrogen/potassium foliar spray if required.', focus: 'Yield quality' },
    ],
    overallHealthScore,
    sourceMode: 'demo',
    modelLabel: 'Demo Nutrient Balance Engine (v1)',
    disclaimer: DEMO_DISCLAIMER,
    timestamp: new Date().toISOString(),
  };
}
