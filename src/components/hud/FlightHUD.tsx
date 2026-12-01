import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity, ArrowDownToLine, Camera, ChevronLeft, Compass, Fuel, Gauge,
  Map as MapIcon, Pause, Play, Radar, RotateCcw, Search, Settings, X,
} from 'lucide-react';
import { ActiveMissionTracker } from '@/components/hud/ActiveMissionTracker';
import { ProgressBar, KeyCap, StatusDot } from '@/components/ui/Indicators';
import { BODY_MAP, PLANETS } from '@/data/planets';
import { useKeyPress } from '@/hooks/useKeyboard';
import { getBodyPosition, simClock } from '@/systems/navigation/orbits';
import { useAppStore } from '@/store/useAppStore';
import { formatNumber } from '@/utils/math';
import type { BodyId } from '@/types';

const CONTROLS = [
  ['W/S', 'Oldinga / orqaga'], ['A/D', 'Burilish'], ['Q/E', 'Aylanish'],
  ['SPACE', 'Tortish'], ['SHIFT', 'Tezlashtirish'], ['C', 'Kamera'], ['M', 'Xarita'], ['ESC', 'Pauza'],
];

function NavigationMap({ destination, onClose, onSelect }: {
  destination: BodyId | null; onClose: () => void; onSelect: (id: BodyId) => void;
}) {
  const [, setTick] = useState(0);
  const [query, setQuery] = useState('');
  useEffect(() => {
    const timer = window.setInterval(() => setTick((v) => v + 1), 700);
    return () => window.clearInterval(timer);
  }, []);
  const entries = PLANETS.filter((body) =>
    body.name.toLowerCase().includes(query.toLowerCase()) || body.latin.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-[#02060c]/90 p-4 backdrop-blur-md">
      <div className="glass-strong scanlines w-full max-w-2xl p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div><p className="eyebrow">NAVIGATSIYA</p><h3 className="font-display text-lg text-white">Quyosh tizimi xaritasi</h3></div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-2.5">
              <Search size={13} className="text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Jism qidirish..." className="w-36 bg-transparent py-1.5 text-[11px] text-slate-200 placeholder:text-slate-600" />
            </label>
            <button onClick={onClose} className="btn-icon"><X size={16} /></button>
          </div>
        </div>
        <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-white/[0.07] bg-[#030810]">
          <div className="absolute inset-0 grid-bg opacity-50" />
          {PLANETS.filter((p) => !p.parent).map((planet) => (
            <div key={planet.id} className="absolute left-1/2 top-1/2 rounded-full border border-cyan-400/15" style={{ width: `${planet.orbitRadius * 0.82}%`, height: `${planet.orbitRadius * 0.82}%`, transform: 'translate(-50%,-50%)' }} />
          ))}
          <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-solar shadow-solar" />
          {entries.map((body) => {
            const pos = getBodyPosition(body.id, simClock.value);
            const active = destination === body.id;
            return (
              <button
                key={body.id}
                onClick={() => onSelect(body.id)}
                title={`${body.name} · ${body.parent ? BODY_MAP[body.parent].name + ' yo‘ldoshi' : 'sayyora'}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition hover:scale-150 ${active ? 'z-10 h-3.5 w-3.5 ring-2 ring-cyan-200' : body.parent ? 'h-2 w-2 opacity-80' : 'h-2.5 w-2.5'}`}
                style={{ left: `${50 + (pos.x / 125) * 46}%`, top: `${50 + (pos.z / 125) * 46}%`, background: body.accent, boxShadow: `0 0 8px ${body.accent}` }}
              />
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {entries.slice(0, 18).map((body) => (
            <button key={body.id} onClick={() => onSelect(body.id)} className={`chip !py-1 ${destination === body.id ? 'chip-active' : ''}`}>{body.name}</button>
          ))}
        </div>
        <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-widest text-slate-600">{entries.length} jism ko‘rsatilmoqda · yo‘nalishni o‘zgartirish uchun tanlang</p>
      </div>
    </div>
  );
}

export function FlightHUD() {
  const navigate = useNavigate();
  const flight = useAppStore((s) => s.flight);
  const setFlight = useAppStore((s) => s.setFlight);
  const beginLanding = useAppStore((s) => s.beginLanding);
  const setSelected = useAppStore((s) => s.setSelectedPlanet);
  const addToast = useAppStore((s) => s.addToast);
  const tutorialSeen = useAppStore((s) => s.tutorialSeen);
  const demoMode = useAppStore((s) => s.demoMode);
  const events = useAppStore((s) => s.events);
  const [mapOpen, setMapOpen] = useState(false);
  const destination = flight.destination ? BODY_MAP[flight.destination] : null;
  const nearest = flight.nearest;

  // M toggles the same state that the button and Escape use, so the map can
  // always be closed without hunting for an off-screen control.
  useEffect(() => {
    const toggle = () => setMapOpen((open) => !open);
    document.addEventListener('astrox:toggle-map', toggle);
    return () => document.removeEventListener('astrox:toggle-map', toggle);
  }, []);
  useKeyPress('Escape', () => {
    if (mapOpen) setMapOpen(false);
    else if (flight.status === 'flying') setFlight({ paused: !flight.paused });
  });

  const distance = useMemo(() => {
    if (!flight.destination) return null;
    const target = getBodyPosition(flight.destination, simClock.value);
    const from = { x: flight.position[0], y: flight.position[1], z: flight.position[2] };
    return Math.max(0, Math.hypot(target.x - from.x, target.y - from.y, target.z - from.z) - destination!.radius);
  }, [flight.destination, flight.position, destination]);

  const land = () => {
    if (!nearest?.canLand) return;
    beginLanding(nearest.id);
    navigate('/qonish');
  };

  const orbit = () => {
    if (!nearest?.canOrbit) return;
    useAppStore.getState().recordOrbit(nearest.id);
    beginLanding(nearest.id);
    addToast({ title: 'Orbital kuzatuv', text: `${nearest.name} atmosferasi va orbital ma’lumotlari qayd etildi.`, kind: 'success' });
    navigate('/qonish');
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-20 text-cyan-100">
      {flight.cameraMode === 'cockpit' && (
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#06101d]/95 to-transparent" />
          <div className="absolute -left-16 top-1/2 h-[150vh] w-28 -translate-y-1/2 rotate-[24deg] rounded-full border-x-[10px] border-[#17293a]/90 shadow-glow" />
          <div className="absolute -right-16 top-1/2 h-[150vh] w-28 -translate-y-1/2 -rotate-[24deg] rounded-full border-x-[10px] border-[#17293a]/90 shadow-glow" />
          <div className="absolute inset-x-[8%] bottom-0 h-32 rounded-t-[50%] border-t-2 border-cyan-400/20 bg-gradient-to-t from-[#06101d] to-transparent" />
          <div className="absolute left-1/2 top-[52%] h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/40" />
        </div>
      )}

      <div className="pointer-events-auto absolute left-4 top-4 w-[240px] md:left-7 md:top-6">
        <div className="hud-frame scanlines px-4 py-3">
          <div className="flex items-center justify-between"><p className="eyebrow">PARVOZ TELEMETRIYASI</p><StatusDot active={flight.status === 'flying'} color={flight.fuel > 15 ? '#4de3ff' : '#ff6b73'} /></div>
          <div className="mt-3 flex items-end justify-between">
            <span className="font-mono text-3xl font-semibold tabular-nums text-white">{formatNumber(flight.speed)}</span>
            <span className="mb-1 font-mono text-[10px] text-slate-500">km/s</span>
          </div>
          <div className="mt-3 space-y-2.5">
            <ProgressBar value={flight.fuel} label="YOQILG‘I" color={flight.fuel < 20 ? '#ff6b73' : '#ffb765'} />
            <ProgressBar value={flight.throttle * 100} label="TORTISH" color="#4de3ff" />
          </div>
          {flight.boost && <p className="mt-2 font-mono text-[9px] uppercase tracking-widest text-orange-300">BOOST FAOL</p>}
        </div>
      </div>

      {!demoMode && (
        <div className="pointer-events-auto absolute left-4 top-[168px] w-[240px] md:left-7 md:top-[176px]">
          <ActiveMissionTracker compact />
          {(!tutorialSeen || Object.keys(events).length <= 1) && (
            <div className="mt-2 hud-frame px-3 py-2 text-[10px] leading-relaxed text-slate-400">
              <p className="eyebrow">BIRINCHI PARVOZ</p>
              <p className="mt-1"><KeyCap>W</KeyCap> tortish · <KeyCap>M</KeyCap> xarita · <KeyCap>SHIFT</KeyCap> boost</p>
              <p className="mt-1">{nearest ? `${nearest.name} yaqin — tugmani bosing.` : 'Yaqin jism paydo bo‘lganda qo‘nish yoki orbital kuzatuv tugmasini tanlang.'}</p>
            </div>
          )}
        </div>
      )}

      <div className="absolute left-1/2 top-4 -translate-x-1/2 text-center md:top-6">
        <p className="eyebrow">{destination ? 'YO‘NALISH' : 'ERKIN PARVOZ'}</p>
        <p className="mt-1 font-display text-lg font-semibold text-white">{destination ? destination.name : 'Koinot kengligi'}</p>
        {distance !== null && <p className="mt-1 font-mono text-[11px] tabular-nums text-cyan-200/80">MASOFA · {formatNumber(distance * 1000)} km</p>}
        {destination && !destination.walkable && (
          <p className="mt-1 text-[10px] text-amber-200/70">
            {demoMode ? 'Qattiq sirt yo‘q · atmosferaga qo‘nish' : 'Qattiq sirt yo‘q · orbital kuzatuv'}
          </p>
        )}
      </div>

      <div className="pointer-events-auto absolute bottom-24 left-4 w-[min(260px,calc(100vw-2rem))] md:left-7">
        <div className="hud-frame px-3 py-2.5">
          <div className="flex items-center justify-between">
            <p className="eyebrow"><Radar size={10} className="mr-1 inline" /> YAQIN JISM</p>
            <StatusDot active={!!nearest} color={nearest?.canLand ? '#5eead4' : '#ffb765'} />
          </div>
          {nearest ? (
            <>
              <p className="mt-1 font-display text-[13px] text-white">{nearest.name} <span className="font-mono text-[9px] text-slate-500">/ {nearest.latin}</span></p>
              <p className="mt-1 font-mono text-[10px] text-cyan-200/80">SIRTGA MASOFA · {formatNumber(Math.max(0, nearest.surfaceDistance) * 1000)} km</p>
              <p className="mt-1 text-[10px] text-slate-500">
                {nearest.canLand
                  ? (demoMode && !BODY_MAP[nearest.id].walkable ? 'Atmosfera qo‘nish zonasida' : 'Qo‘nish zonasida')
                  : nearest.canOrbit ? 'Orbital kuzatuv zonasida' : 'Yaqinlashish davom etmoqda'}
              </p>
            </>
          ) : <p className="mt-1 text-[10px] text-slate-500">Skanerlash... {demoMode ? '8 sayyora' : '18 jism'}</p>}
        </div>
      </div>

      <div className="pointer-events-auto absolute right-4 top-4 flex flex-col items-end gap-2 md:right-7 md:top-6">
        {demoMode ? (
          <button onClick={() => setFlight({ paused: true })} className="btn btn-ghost !px-3 !py-2" title="Pauza"><Pause size={14} /> Pauza</button>
        ) : (
          <>
            <div className="flex gap-2">
              <button onClick={() => setFlight({ cameraMode: flight.cameraMode === 'third' ? 'cockpit' : 'third' })} className="btn btn-ghost !px-3 !py-2" title="Kamera rejimi (C)"><Radar size={14} /> {flight.cameraMode === 'third' ? 'Tashqi' : 'Kokpit'}</button>
              <button onClick={() => setMapOpen(true)} className="btn btn-ghost !px-3 !py-2" title="Xarita (M)"><MapIcon size={14} /></button>
              <button onClick={() => setFlight({ paused: true })} className="btn btn-ghost !px-3 !py-2" title="Pauza (ESC)"><Pause size={14} /></button>
            </div>
            <div className="hud-frame w-[190px] px-3 py-2">
              <div className="flex items-center justify-between text-[10px]"><span className="text-slate-500">HOLAT</span><span className="font-mono text-emerald-300">{flight.paused ? 'PAUZA' : 'FAOL'}</span></div>
              <p className="mt-1 font-mono text-[9px] text-slate-600">BOSIB O‘TGAN: {formatNumber(flight.traveled)} u</p>
            </div>
          </>
        )}
      </div>

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="relative h-12 w-12">
          <span className="absolute left-1/2 top-1/2 h-5 w-px -translate-x-1/2 -translate-y-1/2 bg-cyan-300/50" />
          <span className="absolute left-1/2 top-1/2 h-px w-5 -translate-x-1/2 -translate-y-1/2 bg-cyan-300/50" />
          <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-200" />
        </div>
      </div>

      {!demoMode && (
        <div className="pointer-events-auto absolute bottom-4 left-1/2 hidden -translate-x-1/2 grid-cols-2 gap-x-5 gap-y-1 rounded-lg border border-white/[0.06] bg-[#050d18]/70 px-3 py-2.5 backdrop-blur md:grid">
          {CONTROLS.map(([key, label]) => (
            <span key={key} className="flex items-center gap-2 text-[10px] text-slate-500"><KeyCap>{key}</KeyCap> {label}</span>
          ))}
        </div>
      )}

      <div className="pointer-events-auto absolute bottom-5 right-5 flex flex-col items-end gap-2">
        {nearest?.canLand && (
          <button onClick={land} className="btn btn-solar animate-fade-up wow-shine">
            <ArrowDownToLine size={15} />
            {demoMode && !BODY_MAP[nearest.id].walkable ? `${nearest.name} atmosferasiga qo‘nish` : `${nearest.name}ga qo‘nish`}
          </button>
        )}
        {!demoMode && nearest?.canOrbit && (
          <button onClick={orbit} className="btn btn-primary animate-fade-up"><Camera size={14} /> {nearest.name} orbital kuzatuvi</button>
        )}
        <button onClick={() => navigate(demoMode ? '/' : '/kema')} className="btn btn-ghost !px-3 !py-2"><ChevronLeft size={14} /> {demoMode ? 'Bosh sahifa' : 'Hangarga qaytish'}</button>
      </div>

      {flight.paused && (
        <div className="pointer-events-auto absolute inset-0 z-40 grid place-items-center bg-[#02050b]/80 backdrop-blur-md">
          <div className="glass-strong w-[min(380px,90vw)] p-6 text-center">
            <Pause className="mx-auto mb-3 text-cyan-300" size={30} />
            <h2 className="font-display text-xl text-white">Parvoz to‘xtatildi</h2>
            <p className="mt-2 text-[12px] text-slate-400">Tizimlar kutish rejimida. Davom etish uchun tugmani bosing.</p>
            <button onClick={() => setFlight({ paused: false })} className="btn btn-primary mt-5 w-full"><Play size={15} /> Davom etish</button>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={() => { setMapOpen(true); setFlight({ paused: false }); }} className="btn btn-ghost"><Compass size={14} /> Xarita</button>
              <button onClick={() => navigate('/sozlamalar')} className="btn btn-ghost"><Settings size={14} /> Sozlamalar</button>
            </div>
            <button onClick={() => { navigate('/kema'); setFlight({ paused: false }); }} className="mt-3 flex w-full items-center justify-center gap-2 text-[11px] text-slate-500 hover:text-slate-200"><RotateCcw size={12} /> Hangarga qaytish</button>
          </div>
        </div>
      )}

      {mapOpen && (
        <NavigationMap
          destination={flight.destination}
          onClose={() => setMapOpen(false)}
          onSelect={(id) => {
            setSelected(id);
            setFlight({ destination: id });
            addToast({ title: 'Yo‘nalish o‘zgartirildi', text: `${BODY_MAP[id].name} yangi manzil qilib belgilandi.`, kind: 'info' });
          }}
        />
      )}
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-center font-mono text-[9px] uppercase tracking-widest text-slate-600">
        <Gauge size={10} className="inline" /> FLIGHT-SIM · <Fuel size={10} className="inline" /> {Math.round(flight.fuel)}% · <Activity size={10} className="inline" /> {flight.cameraMode.toUpperCase()}
      </div>
    </div>
  );
}
