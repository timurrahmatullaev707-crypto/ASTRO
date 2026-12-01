import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Eye, Focus, Globe2, Orbit, Plane, Radar, Satellite, Search, Timer } from 'lucide-react';
import { PlanetInfoPanel } from '@/components/panels/PlanetInfoPanel';
import { KeyCap } from '@/components/ui/Indicators';
import { BODY_MAP, DEMO_PLANETS, DEMO_PLANET_IDS, PLANETS, isDemoPlanet } from '@/data/planets';
import { hasWebGL } from '@/utils/webgl';
import { SolarSystemCanvas } from '@/scenes/SolarSystemScene/SolarSystemCanvas';
import { useAppStore } from '@/store/useAppStore';
import type { BodyId } from '@/types';

const SPEEDS = [0, 0.5, 1, 3, 10];

export default function Universe() {
  const navigate = useNavigate();
  const selected = useAppStore((s) => s.selectedPlanet);
  const setSelected = useAppStore((s) => s.setSelectedPlanet);
  const discover = useAppStore((s) => s.discover);
  const startFlight = useAppStore((s) => s.startFlight);
  const beginLanding = useAppStore((s) => s.beginLanding);
  const addToast = useAppStore((s) => s.addToast);
  const timeScale = useAppStore((s) => s.timeScale);
  const setTimeScale = useAppStore((s) => s.setTimeScale);
  const discovered = useAppStore((s) => s.discovered);
  const demoMode = useAppStore((s) => s.demoMode);
  const [focusToken, setFocusToken] = useState(0);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);
  const [query, setQuery] = useState('');

  const catalog = demoMode ? DEMO_PLANETS : PLANETS;
  const activeId: BodyId = demoMode && !isDemoPlanet(selected) ? 'mars' : selected;
  const planet = BODY_MAP[activeId];
  const matches = useMemo(() => catalog.filter((body) =>
    body.name.toLowerCase().includes(query.toLowerCase()) || body.latin.toLowerCase().includes(query.toLowerCase())), [query, catalog]);
  const webgl = useMemo(() => hasWebGL(), []);

  const select = (id: BodyId) => {
    if (demoMode && !DEMO_PLANET_IDS.includes(id)) return;
    setSelected(id);
    discover(id);
    setFocusToken((value) => value + 1);
    setPanelOpen(true);
  };

  const fly = () => {
    startFlight(activeId);
    navigate('/parvoz');
  };
  const land = () => {
    startFlight(activeId);
    beginLanding(activeId);
    navigate('/qonish');
  };
  const orbit = () => {
    startFlight(activeId);
    beginLanding(activeId);
    addToast({
      title: 'Orbital missiya boshlandi',
      text: `${planet.name} qattiq sirtga ega emas. Kuzatuv faqat orbitadan olib boriladi.`,
      kind: 'info',
    });
    navigate('/qonish');
  };

  if (!webgl) {
    return (
      <div className="grid min-h-[70vh] place-items-center px-6 text-center">
        <div className="glass max-w-lg p-8">
          <Radar className="mx-auto mb-4 text-cyan-300" size={36} />
          <h2 className="heading mb-3">WebGL mavjud emas</h2>
          <p className="text-sm leading-relaxed text-slate-400">3D Koinotni ko‘rish uchun brauzeringizda apparat tezlatgichni yoqing yoki zamonaviy brauzerda oching. Sayyora ma’lumotlarini “Sayyoralar” bo‘limida ko‘rishingiz mumkin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-3.5rem)] min-h-[620px] overflow-hidden bg-void">
      <SolarSystemCanvas
        mode="explore"
        selected={activeId}
        onSelect={select}
        focusToken={focusToken}
        showOrbits={showOrbits}
        showLabels={showLabels}
        visibleIds={demoMode ? DEMO_PLANET_IDS : undefined}
      />
      <div className="pointer-events-none absolute inset-0 vignette" />

      <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-[360px] md:left-7 md:top-6">
        <p className="eyebrow">REAL VAQT · QUYOSH TIZIMI</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white md:text-4xl">Koinot</h1>
        <p className="mt-2 hidden text-[12px] leading-relaxed text-slate-400 md:block">
          {demoMode
            ? '8 sayyoradan birini tanlang. Hammasiga qo‘nish mumkin: qattiq sirtga — astronavt, gaz va muz gigantlariga — atmosfera zondi.'
            : 'Sayyorani tanlab ma’lumot oling, so‘ngra kemada u tomonga uching. Orbitalar ta’limiy vaqt masshtabida ko‘rsatilgan.'}
        </p>
        <div className="pointer-events-auto mt-4 flex flex-wrap gap-2">
          <span className="chip chip-active"><Satellite size={11} /> {discovered.filter((id) => !demoMode || isDemoPlanet(id)).length}/{catalog.length} kashf qilindi</span>
          <span className="chip"><Orbit size={11} /> {demoMode ? DEMO_PLANET_IDS.length : PLANETS.filter((p) => !p.parent).length} sayyora</span>
        </div>
        <div className="pointer-events-auto mt-3 w-full max-w-[320px]">
          <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#06101d]/85 px-3 backdrop-blur">
            <Search size={13} className="text-slate-500" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Jism nomi bilan qidirish..." className="w-full bg-transparent py-2 text-[11px] text-slate-200 placeholder:text-slate-600" />
          </label>
          {query && (
            <div className="mt-2 max-h-44 overflow-y-auto rounded-lg border border-white/10 bg-[#06101d]/95 p-1.5 backdrop-blur">
              {matches.length ? matches.map((body) => (
                <button key={body.id} onClick={() => { select(body.id); setQuery(''); }} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[11px] text-slate-300 hover:bg-cyan-400/10 hover:text-white">
                  <span className="h-2 w-2 rounded-full" style={{ background: body.accent }} />
                  <span>{body.name}</span><span className="ml-auto font-mono text-[9px] text-slate-600">{body.latin}</span>
                </button>
              )) : <p className="px-2 py-2 text-[10px] text-slate-500">Hech narsa topilmadi</p>}
            </div>
          )}
        </div>
      </div>

      {panelOpen && (
        <div className="absolute right-3 top-3 z-10 w-[min(350px,calc(100vw-2rem))] md:right-7 md:top-6">
          <PlanetInfoPanel planet={planet} onFly={fly} onLand={land} onOrbit={orbit} />
        </div>
      )}

      {demoMode && (
        <div className="pointer-events-auto absolute bottom-4 left-1/2 z-10 w-[min(780px,calc(100vw-2rem))] -translate-x-1/2">
          <div className="glass-strong wow-frame px-3 py-2.5">
            <div className="mb-2 flex items-center justify-between px-1">
              <p className="eyebrow">8 SAYYORA · HAMMASIGA QO‘NISH BOR</p>
              <p className="hidden font-mono text-[9px] uppercase tracking-wider text-slate-500 sm:block">Tanla · kuzat · qo‘n</p>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {DEMO_PLANETS.map((body) => {
                const active = body.id === activeId;
                return (
                  <button
                    key={body.id}
                    onClick={() => select(body.id)}
                    className={`flex min-w-[82px] flex-1 flex-col items-center gap-1 rounded-lg border px-2 py-2 transition hover:-translate-y-0.5 ${
                      active ? 'border-cyan-300/60 bg-cyan-400/10 shadow-glow-sm' : 'border-white/[0.06] bg-white/[0.02] hover:border-cyan-300/30'
                    }`}
                  >
                    <span className="planet-orb h-9 w-9" style={{ backgroundImage: `url(${body.texture})`, animationDuration: '26s' }} />
                    <span className={`font-display text-[10px] ${active ? 'text-white' : 'text-slate-300'}`}>{body.name}</span>
                    <span className="font-mono text-[7px] uppercase tracking-wider text-slate-600">{body.walkable ? 'sirt' : 'atmosfera'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {!demoMode && (
        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 md:bottom-6">
          <div className="glass flex items-center gap-2 px-3 py-2">
            <Timer size={14} className="text-cyan-300/80" />
            <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500">Vaqt</span>
            {SPEEDS.map((speed) => (
              <button key={speed} onClick={() => setTimeScale(speed)} className={`rounded px-1.5 py-1 font-mono text-[10px] transition ${timeScale === speed ? 'bg-cyan-400/20 text-cyan-100' : 'text-slate-500 hover:text-slate-200'}`}>
                {speed === 0 ? '⏸' : `${speed}×`}
              </button>
            ))}
          </div>
          <button onClick={() => setShowOrbits((v) => !v)} className={`btn btn-ghost !px-3 !py-2 ${showOrbits ? '!text-cyan-200' : ''}`} title="Orbita chiziqlari"><Orbit size={14} /></button>
          <button onClick={() => setShowLabels((v) => !v)} className={`btn btn-ghost !px-3 !py-2 ${showLabels ? '!text-cyan-200' : ''}`} title="Nomlari"><Eye size={14} /></button>
          <button onClick={() => setPanelOpen((v) => !v)} className="btn btn-ghost !px-3 !py-2" title="Ma’lumot paneli"><Focus size={14} /></button>
          <button onClick={() => navigate('/xarita')} className="btn btn-ghost !px-3 !py-2" title="Xarita"><Compass size={14} /></button>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-5 left-5 hidden text-[10px] leading-relaxed text-slate-600 xl:block">
        <p><KeyCap>DRAG</KeyCap> aylanish · <KeyCap>SCROLL</KeyCap> yaqinlashish · <KeyCap>CLICK</KeyCap> sayyora tanlash</p>
        <p className="mt-1"><Plane size={10} className="inline" /> Tanlangan: {planet.name} · masofa {planet.distanceAu} AU</p>
        <p className="mt-1">※ Vizual sirt va orbital harakat soddalashtirilgan.</p>
      </div>
      <div className="pointer-events-none absolute right-7 top-[470px] hidden font-mono text-[9px] uppercase tracking-widest text-slate-700 xl:block">
        GLOB2 / SOL / SYSTEM-01 <Globe2 size={10} className="inline" />
      </div>
    </div>
  );
}
