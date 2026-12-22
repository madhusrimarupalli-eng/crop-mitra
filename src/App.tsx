import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { YieldPredictionPage } from './pages/YieldPredictionPage';
import { CropRecommendationPage } from './pages/CropRecommendationPage';
import { FertilizerPage } from './pages/FertilizerPage';
import { WeatherAdvisoryPage } from './pages/WeatherAdvisoryPage';
import { HistoryPage } from './pages/HistoryPage';
import { ProfilePage } from './pages/ProfilePage';

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Marketing & Auth */}
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/login" element={<Navigate to="/auth" replace />} />
            <Route path="/register" element={<Navigate to="/auth?mode=register" replace />} />

            {/* Core Advisory Tools (accessible immediately; auto-saves when signed in) */}
            <Route path="/yield-prediction" element={<YieldPredictionPage />} />
            <Route path="/crop-recommendation" element={<CropRecommendationPage />} />
            <Route path="/fertilizer-recommendation" element={<FertilizerPage />} />
            <Route path="/weather-advisory" element={<WeatherAdvisoryPage />} />

            {/* Authenticated Farmer Account Pages */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <HistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
