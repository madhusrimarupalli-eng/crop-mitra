# AgriPredict AI

**Smart Farming, Better Harvest, Brighter Future.**

AgriPredict AI is a modern, responsive agriculture decision-support web application built with **React**, **TypeScript**, **Tailwind CSS**, **Recharts**, and **Supabase** — structured for seamless real AI/ML model integration.

## Features

1. **Home Page (`/`)** — Agriculture-themed landing page with custom farming imagery, platform overview, feature cards, and clear AI/Demo transparency.
2. **Login & Registration (`/auth`)** — Split-screen authentication supporting live Supabase Auth or instant Local Demo Mode exploration.
3. **Farmer Dashboard (`/dashboard`)** — KPI overview, yield trend & analysis breakdown charts, quick launchers, recent predictions, and weather snapshot.
4. **Crop Yield Prediction (`/yield-prediction`)** — Soil type, NPK, pH, temperature, rainfall, humidity, crop name, and field area inputs with benchmark bar chart, growth stage projection, factor scorecards, and JSON export.
5. **Crop Recommendation (`/crop-recommendation`)** — Top 3 suitable crop matches ranked with suitability scores, agronomic reasons, growing specs, and radar comparison chart.
6. **Fertilizer Recommendation (`/fertilizer-recommendation`)** — NPK deficit/surplus bar chart, soil pH amendment advice, dosage calculators scaled to farm area, application timeline, and organic alternatives.
7. **Weather Advisory (`/weather-advisory`)** — Live 7-day weather forecast via Open-Meteo (no API key required) with graceful demo fallback, temperature/rainfall chart, and dynamic farming advisories.
8. **Prediction History (`/history`)** — Search, filter by type, inspect detailed modal records, delete entries, and export CSV reports.
9. **Farm Profile (`/profile`)** — Editable farmer profile, primary soil & crop preferences, and Supabase / ML API connection status panel.

## Transparent Demo Mode

- **AI/ML Models**: When `VITE_ML_API_URL` is blank, all yield/crop/fertilizer predictions run through a deterministic agronomic demo engine and are **explicitly labeled as Demo Simulation results** so they are never misrepresented as live AI outputs.
- **Supabase Auth & DB**: When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are blank, the app runs seamlessly in **Local Demo Mode** using browser `localStorage` so every button, save, history view, and profile edit works immediately.

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure Supabase & ML backend
cp .env.example .env

# 3. Start development server
npm run dev

# 4. Build for production
npm run build
```

## Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy your **Project URL** and **Anon Key** from **Project Settings → API** into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

## Connecting a Real AI/ML Backend

Set `VITE_ML_API_URL` in `.env` (for example, a FastAPI or Flask service hosting your trained scikit-learn / XGBoost / TensorFlow models). [`src/services/mlApi.ts`](./src/services/mlApi.ts) automatically sends POST requests to:

- `POST {VITE_ML_API_URL}/predict-yield`
- `POST {VITE_ML_API_URL}/recommend-crops`
- `POST {VITE_ML_API_URL}/recommend-fertilizer`

Once connected, badges automatically switch from **Demo Simulation** to **Live ML Model**.
