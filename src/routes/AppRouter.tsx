'use client';

import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Navigation } from '../components/Navigation';
import { useApiData } from '../hooks/useApiData';
import { COLORS } from '../theme';

const Overview = lazy(() => import('../pages/Overview'));
const Adoption = lazy(() => import('../pages/Adoption'));
const Feedback = lazy(() => import('../pages/Feedback'));
const Pipeline = lazy(() => import('../pages/Pipeline'));
const Cost = lazy(() => import('../pages/Cost'));
const Domain = lazy(() => import('../pages/Domain'));

function Spinner() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full" />
    </div>
  );
}

export function AppRouter() {
  const { lastUpdated, isSyncing, triggerSync } = useApiData();

  return (
    <div className="min-h-screen" style={{ background: COLORS.background }}>
      <Navigation lastUpdated={lastUpdated} isSyncing={isSyncing} onSync={() => triggerSync(false)} />
      <main className="p-6 md:p-8 lg:p-10">
        <div className="max-w-7xl mx-auto">
          <Suspense fallback={<Spinner />}>
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/adoption" element={<Adoption />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="/pipeline" element={<Pipeline />} />
              <Route path="/cost" element={<Cost />} />
              <Route path="/domains" element={<Domain />} />
            </Routes>
          </Suspense>
        </div>
      </main>
    </div>
  );
}
