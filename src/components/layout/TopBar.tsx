import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronRight, Radio, Volume2, VolumeX } from 'lucide-react';
import { DEMO_NAV_PATHS, NAV_ITEMS } from '@/components/navigation/navItems';
import { SHIP_MAP } from '@/data/ships';
import { audio } from '@/systems/audio/audioManager';
import { useAppStore } from '@/store/useAppStore';
import type { Quality } from '@/types';

const QUALITIES: Quality[] = ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'];

export function TopBar() {
  const { pathname } = useLocation();
  const locationName = useAppStore((s) => s.location);
  const shipId = useAppStore((s) => s.shipId);
  const shipName = useAppStore((s) => s.shipName);
  const demoMode = useAppStore((s) => s.demoMode);
  const quality = useAppStore((s) => s.quality);
  const setQuality = useAppStore((s) => s.setQuality);
  const audioEnabled = useAppStore((s) => s.audioEnabled);
  const setAudio = useAppStore((s) => s.setAudio);
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const navItems = demoMode ? NAV_ITEMS.filter((item) => DEMO_NAV_PATHS.includes(item.path)) : NAV_ITEMS;
  const nav = navItems.find((item) => item.path === pathname);
  const title = demoMode && pathname === '/' ? 'Bosh sahifa'
    : nav?.label ?? (pathname === '/parvoz' ? 'Parvoz boshqaruvi' : pathname === '/sirt' ? 'Sirt tadqiqoti' : pathname === '/qonish' ? 'Qo‘nish ketma-ketligi' : 'ASTROX');

  const toggleAudio = () => {
    const next = !audioEnabled;
    audio.unlock();
    audio.setEnabled(next);
    setAudio(next);
    if (next) audio.playUi();
  };

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-white/[0.06] bg-[#050b15]/80 px-4 backdrop-blur-xl md:px-7">
      <div className="flex min-w-0 items-center gap-2 text-[11px]">
        <span className="hidden font-mono uppercase tracking-[0.2em] text-slate-600 sm:inline">ASTROX</span>
        <ChevronRight size={12} className="hidden text-slate-700 sm:inline" />
        <span className="truncate font-display font-medium text-slate-200">{title}</span>
        <span className="ml-2 hidden items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-300/90 lg:inline-flex">
          <Radio size={10} className="animate-blink" /> Tizim faol
        </span>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        <div className="hidden items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-1.5 lg:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-glow-sm" />
          <span className="font-mono text-[10px] text-slate-400">{locationName}</span>
        </div>
        {!demoMode && (
          <div className="hidden items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-1.5 xl:flex">
            <span className="font-mono text-[10px] text-slate-500">KEMA</span>
            <span className="font-mono text-[10px] text-cyan-100">{shipName || SHIP_MAP[shipId]?.name}</span>
          </div>
        )}
        <div className={`hidden items-center gap-0.5 rounded-lg border border-white/[0.07] bg-white/[0.02] p-0.5 sm:flex ${demoMode ? '!hidden' : ''}`}>
          {QUALITIES.map((q) => (
            <button
              key={q}
              onClick={() => setQuality(q)}
              title={`Sifat: ${q}`}
              className={`rounded px-2 py-1 font-mono text-[9px] tracking-wider transition ${quality === q ? 'bg-cyan-400/15 text-cyan-200' : 'text-slate-500 hover:text-slate-300'}`}
            >
              {q}
            </button>
          ))}
        </div>
        <button onClick={toggleAudio} className="btn-icon" title={audioEnabled ? 'Ovozni o‘chirish' : 'Ovozni yoqish'} aria-label="Ovoz">
          {audioEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <span className="hidden font-mono text-[11px] tabular-nums text-slate-400 md:inline">
          {clock.toLocaleTimeString('uz-UZ', { hour12: false })}
        </span>
      </div>
    </header>
  );
}
