import { PredictionRecord, UserProfile } from '../types';
import { isSupabaseConfigured, supabase } from './supabase';

const PREDICTIONS_KEY = 'agripredict_predictions_v1';
const PROFILE_KEY_PREFIX = 'agripredict_profile_v1_';

const makeSeedPredictions = (userId: string): PredictionRecord[] => {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'demo-seed-1',
      user_id: userId,
      type: 'yield',
      title: 'Wheat Yield Prediction',
      summary: 'Estimated 4.82 t/ha (+26.8% vs regional avg) on 4.5 ha Loamy field',
      crop_name: 'Wheat',
      primary_metric: '4.82 t/ha',
      inputs: {
        cropName: 'Wheat',
        soilType: 'Loamy',
        nitrogen: 98,
        phosphorus: 50,
        potassium: 38,
        temperature: 19,
        rainfall: 95,
        humidity: 58,
        ph: 6.7,
        areaHectares: 4.5,
      },
      result: {
        predictedYield: 4.82,
        totalHarvest: 21.69,
        regionalAverage: 3.8,
        optimalPotential: 6.2,
        rating: 'Good',
      },
      source_mode: 'demo',
      created_at: new Date(now - day * 1).toISOString(),
    },
    {
      id: 'demo-seed-2',
      user_id: userId,
      type: 'crop_recommendation',
      title: 'Top 3 Crop Recommendation',
      summary: 'Best matches: Rice (92%), Maize (85%), Sugarcane (79%)',
      crop_name: 'Rice',
      primary_metric: 'Rice · 92% fit',
      inputs: {
        soilType: 'Alluvial',
        nitrogen: 92,
        phosphorus: 48,
        potassium: 42,
        ph: 6.4,
        rainfall: 210,
        temperature: 27,
        humidity: 78,
      },
      result: {
        topCrops: [
          { rank: 1, cropName: 'Rice', suitabilityScore: 92 },
          { rank: 2, cropName: 'Maize', suitabilityScore: 85 },
          { rank: 3, cropName: 'Sugarcane', suitabilityScore: 79 },
        ],
      },
      source_mode: 'demo',
      created_at: new Date(now - day * 3).toISOString(),
    },
    {
      id: 'demo-seed-3',
      user_id: userId,
      type: 'fertilizer',
      title: 'Rice Fertilizer Plan',
      summary: 'Deficit detected in Nitrogen; suggested Neem-Coated Urea & DAP',
      crop_name: 'Rice',
      primary_metric: 'Health 76/100',
      inputs: {
        cropName: 'Rice',
        soilType: 'Alluvial',
        nitrogen: 68,
        phosphorus: 36,
        potassium: 40,
        ph: 6.3,
        areaHectares: 3,
      },
      result: {
        overallHealthScore: 76,
        soilPHStatus: 'Optimal',
      },
      source_mode: 'demo',
      created_at: new Date(now - day * 6).toISOString(),
    },
    {
      id: 'demo-seed-4',
      user_id: userId,
      type: 'yield',
      title: 'Maize Yield Prediction',
      summary: 'Estimated 6.94 t/ha (+33.5% vs regional avg) on 2.0 ha Alluvial field',
      crop_name: 'Maize',
      primary_metric: '6.94 t/ha',
      inputs: {
        cropName: 'Maize',
        soilType: 'Alluvial',
        nitrogen: 108,
        phosphorus: 49,
        potassium: 44,
        temperature: 24,
        rainfall: 130,
        humidity: 66,
        ph: 6.5,
        areaHectares: 2.0,
      },
      result: {
        predictedYield: 6.94,
        totalHarvest: 13.88,
        regionalAverage: 5.2,
        optimalPotential: 9.0,
        rating: 'Excellent',
      },
      source_mode: 'demo',
      created_at: new Date(now - day * 11).toISOString(),
    },
  ];
};

function readLocalPredictions(userId: string): PredictionRecord[] {
  try {
    const raw = localStorage.getItem(PREDICTIONS_KEY);
    if (!raw) {
      const seeds = makeSeedPredictions(userId);
      localStorage.setItem(PREDICTIONS_KEY, JSON.stringify(seeds));
      return seeds;
    }
    const all = JSON.parse(raw) as PredictionRecord[];
    return all
      .filter((r) => r.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } catch {
    return [];
  }
}

export async function listPredictions(userId: string): Promise<PredictionRecord[]> {
  if (isSupabaseConfigured && supabase && !userId.startsWith('demo-')) {
    const { data, error } = await supabase
      .from('predictions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []) as PredictionRecord[];
  }
  return readLocalPredictions(userId);
}

export async function savePrediction(
  record: Omit<PredictionRecord, 'id' | 'created_at'>
): Promise<PredictionRecord> {
  if (isSupabaseConfigured && supabase && !record.user_id.startsWith('demo-')) {
    const { data, error } = await supabase
      .from('predictions')
      .insert(record)
      .select()
      .single();
    if (error) throw error;
    return data as PredictionRecord;
  }

  const created: PredictionRecord = {
    ...record,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    created_at: new Date().toISOString(),
  };
  const raw = localStorage.getItem(PREDICTIONS_KEY);
  const existing = raw ? (JSON.parse(raw) as PredictionRecord[]) : [];
  localStorage.setItem(PREDICTIONS_KEY, JSON.stringify([created, ...existing]));
  return created;
}

export async function deletePrediction(id: string, userId: string): Promise<void> {
  if (isSupabaseConfigured && supabase && !userId.startsWith('demo-')) {
    const { error } = await supabase
      .from('predictions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw error;
    return;
  }

  const raw = localStorage.getItem(PREDICTIONS_KEY);
  if (!raw) return;
  const existing = JSON.parse(raw) as PredictionRecord[];
  localStorage.setItem(
    PREDICTIONS_KEY,
    JSON.stringify(existing.filter((r) => !(r.id === id && r.user_id === userId)))
  );
}

export function resetLocalDemoPredictions(userId: string): PredictionRecord[] {
  const seeds = makeSeedPredictions(userId);
  localStorage.setItem(PREDICTIONS_KEY, JSON.stringify(seeds));
  return seeds;
}

export async function fetchUserProfile(userId: string, email: string, fallbackName = ''): Promise<UserProfile> {
  if (isSupabaseConfigured && supabase && !userId.startsWith('demo-')) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (!error && data) {
      return data as UserProfile;
    }
  }

  const key = PROFILE_KEY_PREFIX + userId;
  const cached = localStorage.getItem(key);
  if (cached) {
    return JSON.parse(cached) as UserProfile;
  }

  const defaultProfile: UserProfile = {
    id: userId,
    email,
    full_name: fallbackName || email.split('@')[0] || 'Farmer',
    phone: '+91 98765 43210',
    farm_name: 'Green Valley Farms',
    location: 'Pune, Maharashtra',
    farm_size: 5.5,
    farm_size_unit: 'hectares',
    primary_soil_type: 'Loamy',
    primary_crops: ['Wheat', 'Rice', 'Maize'],
    preferred_units: 'metric',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  localStorage.setItem(key, JSON.stringify(defaultProfile));
  return defaultProfile;
}

export async function updateUserProfile(profile: UserProfile): Promise<UserProfile> {
  const updated: UserProfile = { ...profile, updated_at: new Date().toISOString() };
  if (isSupabaseConfigured && supabase && !profile.id.startsWith('demo-')) {
    const { data, error } = await supabase
      .from('profiles')
      .upsert(updated)
      .select()
      .single();
    if (error) throw error;
    return data as UserProfile;
  }

  localStorage.setItem(PROFILE_KEY_PREFIX + profile.id, JSON.stringify(updated));
  return updated;
}
