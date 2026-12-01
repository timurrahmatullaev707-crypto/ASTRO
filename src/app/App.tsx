import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AppRouter } from '@/app/router';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { Tutorial } from '@/components/layout/Tutorial';
import { BootScreen } from '@/components/loading/BootScreen';
import { ToastHost } from '@/components/ui/ToastHost';
import { keyboard } from '@/hooks/useKeyboard';
import { audio } from '@/systems/audio/audioManager';
import { useAppStore } from '@/store/useAppStore';

export default function App() {
  const booted = useAppStore((s) => s.booted);
  const demoMode = useAppStore((s) => s.demoMode);
  const setBooted = useAppStore((s) => s.setBooted);
  const audioEnabled = useAppStore((s) => s.audioEnabled);
  const volume = useAppStore((s) => s.volume);
  const { pathname } = useLocation();

  useEffect(() => keyboard.init(), []);
  useEffect(() => { audio.setEnabled(audioEnabled); }, [audioEnabled]);
  useEffect(() => { audio.setVolume(volume); }, [volume]);
  useEffect(() => {
    const scene = pathname === '/parvoz' ? 'flight'
      : pathname === '/qonish' ? 'landing'
        : pathname === '/sirt' ? 'surface' : 'menu';
    audio.setScene(scene);
  }, [pathname]);

  // Demo ochilganda 8 ta texture yuklanishini kutmaymiz — 3D sahna darhol ko‘rinadi.
  useEffect(() => {
    if (demoMode && !booted) setBooted();
  }, [demoMode, booted, setBooted]);

  if (!booted) return <BootScreen />;

  return (
    <div className="min-h-screen bg-void">
      <Sidebar />
      <div className="md:pl-[76px]">
        <TopBar />
        <main className="relative min-h-[calc(100vh-3.5rem)]">
          <AppRouter />
        </main>
      </div>
      {!demoMode && <Tutorial />}
      <ToastHost />
    </div>
  );
}
