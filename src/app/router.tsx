import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Universe = lazy(() => import('@/pages/Universe'));
const Planets = lazy(() => import('@/pages/Planets'));
const Hangar = lazy(() => import('@/pages/Hangar'));
const FlightPage = lazy(() => import('@/pages/FlightPage'));
const Landing = lazy(() => import('@/pages/Landing'));
const Surface = lazy(() => import('@/pages/Surface'));
const Missions = lazy(() => import('@/pages/Missions'));
const MapPage = lazy(() => import('@/pages/MapPage'));
const Research = lazy(() => import('@/pages/Research'));
const AstroGuide = lazy(() => import('@/pages/AstroGuide'));
const Statistics = lazy(() => import('@/pages/Statistics'));
const Settings = lazy(() => import('@/pages/Settings'));
const Modules = lazy(() => import('@/pages/Modules'));

const DEMO_HIDDEN = new Set(['/kema', '/missiyalar', '/xarita', '/astroguide', '/modullar', '/statistikalar']);

function PageFallback() {
  return (
    <div className="grid min-h-[70vh] place-items-center">
      <div className="text-center">
        <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-cyan-300/20 border-t-cyan-300" />
        <p className="eyebrow">Interfeys yuklanmoqda</p>
      </div>
    </div>
  );
}

export function AppRouter() {
  const demoMode = useAppStore((s) => s.demoMode);
  const { pathname } = useLocation();
  if (demoMode && DEMO_HIDDEN.has(pathname)) return <Navigate to="/" replace />;

  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/koinot" element={<Universe />} />
        <Route path="/sayyoralar" element={<Planets />} />
        <Route path="/kema" element={<Hangar />} />
        <Route path="/parvoz" element={<FlightPage />} />
        <Route path="/qonish" element={<Landing />} />
        <Route path="/sirt" element={<Surface />} />
        <Route path="/missiyalar" element={<Missions />} />
        <Route path="/xarita" element={<MapPage />} />
        <Route path="/tadqiqotlar" element={<Research />} />
        <Route path="/astroguide" element={<AstroGuide />} />
        <Route path="/statistikalar" element={<Statistics />} />
        <Route path="/sozlamalar" element={<Settings />} />
        <Route path="/modullar" element={<Modules />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
