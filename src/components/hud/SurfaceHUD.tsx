import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CarFront, Check, ChevronLeft, Compass, Crosshair, Map as MapIcon, Microscope, Pause, Play, Radar, X } from 'lucide-react';
import { ActiveMissionTracker } from '@/components/hud/ActiveMissionTracker';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { KeyCap, ProgressBar, StatusDot } from '@/components/ui/Indicators';
import { BODY_MAP, SURFACE_POINTS } from '@/data/planets';
import { MISSIONS } from '@/data/missions';
import { useAppStore } from '@/store/useAppStore';
import { formatNumber } from '@/utils/math';
import type { SurfaceInfo } from '@/scenes/PlanetSurfaceScene/SurfaceScene';
import type { BodyId } from '@/types';

const CONTROLS = [
  ['WASD', 'Harakat'], ['SPACE', 'Sakrash'], ['SHIFT', 'Yugurish'], ['MOUSE', 'Kamera'],
  ['E', 'O‘zaro ta’sir'], ['R', 'Rover'], ['V', 'Kamera'], ['M', 'Xarita'], ['ESC', 'Pauza'],
];

function MiniMap({ info, planet }: { info: SurfaceInfo; planet: BodyId }) {
  const points = SURFACE_POINTS.filter((p) => p.planet === planet);
  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-[#02060c]/90 p-4 backdrop-blur-md">
      <div className="glass-strong w-full max-w-lg p-5">
        <div className="mb-3 flex items-center justify-between"><h3 className="font-display text-lg text-white">Sirt xaritasi · {BODY_MAP[planet].name}</h3><span className="chip">MASSHTAB 1:2000</span></div>
        <div className="relative aspect-square w-full rounded-lg border border-white/10 bg-[#050b14]">
          <div className="absolute inset-0 grid-bg opacity-60" />
          <div className="absolute left-1/2 top-1/2 h-px w-full bg-cyan-400/10" />
          <div className="absolute left-1/2 top-1/2 h-full w-px bg-cyan-400/10" />
          {points.map((point) => (
            <div key={point.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${50 + (point.position[0] / 150) * 46}%`, top: `${50 + (point.position[2] / 150) * 46}%` }}>
              <div className="mx-auto h-2.5 w-2.5 rounded-full" style={{ background: point.kind === 'sample' ? '#ffb765' : '#4de3ff', boxShadow: '0 0 8px currentColor' }} />
              <span className="mt-1 block whitespace-nowrap text-[8px] text-slate-400">{point.name}</span>
            </div>
          ))}
          <div className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-cyan-400 shadow-glow-sm" style={{ left: `${50 + (info.position[0] / 150) * 46}%`, top: `${50 + (info.position[2] / 150) * 46}%` }} />
        </div>
        <p className="mt-3 text-center text-[10px] text-slate-500">Sizning holatingiz · ko‘k nuqtalar tadqiqot obyektlari</p>
      </div>
    </div>
  );
}

export function SurfaceHUD({ info, planet }: { info: SurfaceInfo; planet: BodyId }) {
  const navigate = useNavigate();
  const completed = useAppStore((s) => s.completedMissions);
  const events = useAppStore((s) => s.events);
  const inRover = useAppStore((s) => s.surface.inRover);
  const setFlight = useAppStore((s) => s.setFlight);
  const flight = useAppStore((s) => s.flight);
  const samples = useAppStore((s) => s.samples);
  const tutorialSeen = useAppStore((s) => s.tutorialSeen);
  const demoMode = useAppStore((s) => s.demoMode);
  const [mapOpen, setMapOpen] = useState(false);
  useEffect(() => {
    const handler = () => setMapOpen((value) => !value);
    document.addEventListener('astrox:toggle-map', handler);
    return () => document.removeEventListener('astrox:toggle-map', handler);
  }, []);

  const missions = MISSIONS.filter((m) => m.planet === planet);
  const planetData = BODY_MAP[planet];
  const interactions = Object.keys(events).filter((key) => key.startsWith('visit:') || key.startsWith('sample:')).length;
  const showSurfaceHint = !tutorialSeen || interactions === 0;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 text-cyan-100">
      <div className="pointer-events-auto absolute left-4 top-4 w-[min(300px,calc(100vw-2rem))] md:left-7 md:top-6">
        <GlassPanel eyebrow="SIRT REJIMI" title={planetData.name}>
          <div className="flex items-center justify-between text-[11px]"><span className="text-slate-500">Holat</span><span className="font-mono text-emerald-300">{inRover ? 'ROVER' : 'ASTRONAVT'}</span></div>
          <div className="mt-2 flex items-center justify-between text-[11px]"><span className="text-slate-500">Tezlik</span><span className="font-mono text-cyan-100">{formatNumber(info.speed * 3.6)} km/h</span></div>
          <div className="mt-1 flex items-center justify-between text-[10px]"><span className="text-slate-500">Balandlik</span><span className="font-mono text-slate-300">{formatNumber(info.altitude, 1)} m</span></div>
          <div className="mt-3"><ProgressBar value={Math.min(100, (info.speed / 9) * 100)} color={inRover ? '#ffb765' : '#4de3ff'} label="HARAKAT" /></div>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-slate-500"><StatusDot active={info.grounded} color={info.grounded ? '#5eead4' : '#ffb765'} /> {info.grounded ? 'YERDA' : 'HAVODA'} · TORTISHISH {planetData.gravity} m/s²</div>
        </GlassPanel>
        {!demoMode && (
          <div className="mt-2 hud-frame px-3 py-2">
            <div className="flex items-center justify-between">
              <p className="eyebrow">SKAFANDR · SIM</p>
              <span className="font-mono text-[9px] text-slate-600">{info.cameraMode === 'first' ? 'FPV' : 'TPV'}</span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[9px]">
              <div><span className="block text-slate-600">O₂</span><span className="text-emerald-300">{Math.max(72, 96 - Math.round(info.speed * 0.6))}%</span></div>
              <div><span className="block text-slate-600">BOSIM</span><span className="text-cyan-200">101.3</span></div>
              <div><span className="block text-slate-600">BATAREYA</span><span className="text-amber-200">{Math.max(64, 92 - Math.round(info.altitude))}%</span></div>
            </div>
            {info.cameraMode === 'first' && (
              <div className="pointer-events-none absolute inset-x-0 top-[-64px] flex justify-center">
                <div className="h-8 w-8 rounded-full border border-cyan-300/30" />
              </div>
            )}
          </div>
        )}
        {showSurfaceHint && (
          <div className="mt-2 hud-frame px-3 py-2 text-[10px] leading-relaxed text-slate-400">
            <p className="eyebrow">BIRINCHI QO‘NISH</p>
            <p className="mt-1">Belgilarga yaqinlashib <KeyCap>E</KeyCap> bilan tadqiqot qiling.</p>
            <p className="mt-1"><KeyCap>WASD</KeyCap> harakat · <KeyCap>E</KeyCap> namuna</p>
          </div>
        )}
      </div>

      {!demoMode && (
        <div className="pointer-events-auto absolute right-4 top-4 w-[min(290px,calc(100vw-2rem))] space-y-2 md:right-7 md:top-6">
          <ActiveMissionTracker />
          <GlassPanel eyebrow="MISSIYALAR" title={planetData.name + ' vazifalari'}>
            {missions.length ? missions.map((mission) => {
              const done = mission.objectives.filter((objective) => {
                const key = `${objective.type}:${objective.target}`;
                return (events[key] ?? 0) > 0;
              }).length;
              const complete = completed.includes(mission.id);
              return (
                <div key={mission.id} className="mb-3 last:mb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] ${complete ? 'text-emerald-300' : 'text-slate-300'}`}>{complete && <Check size={11} className="mr-1 inline" />}{mission.title}</span>
                    <span className="font-mono text-[9px] text-slate-500">{done}/{mission.objectives.length}</span>
                  </div>
                  <div className="mt-1"><ProgressBar value={(done / mission.objectives.length) * 100} height={3} color={complete ? '#5eead4' : '#4de3ff'} /></div>
                </div>
              );
            }) : <p className="text-[11px] text-slate-500">Bu jism uchun maxsus missiya yo‘q.</p>}
          </GlassPanel>
        </div>
      )}

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-70">
        <Crosshair size={22} strokeWidth={1} className="text-cyan-200/70" />
      </div>

      {info.nearPoint && !inRover && (
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 rounded-lg border border-cyan-300/30 bg-[#071422]/90 px-4 py-2 text-center backdrop-blur">
          <p className="font-display text-[12px] text-white">{info.nearPoint.name}</p>
          <p className="mt-1 text-[10px] text-slate-400"><KeyCap>E</KeyCap> {info.nearPoint.sampleId ? 'Namunani olish' : 'Tadqiqot qilish'}</p>
        </div>
      )}
      {inRover && info.nearPoint && (
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 rounded-lg border border-orange-300/30 bg-[#1c1208]/90 px-4 py-2 text-[11px] text-orange-100 backdrop-blur">
          Tadqiqot nuqtasiga yetib keldingiz — chiqib o‘zaro ta’sir qiling
        </div>
      )}
      {!demoMode && info.nearRover && !inRover && (
        <div className="absolute bottom-44 left-1/2 -translate-x-1/2 text-[11px] text-slate-300"><KeyCap>R</KeyCap> Roverga o‘tirish</div>
      )}
      {!demoMode && info.nearShip && !inRover && (
        <div className="absolute bottom-48 left-1/2 -translate-x-1/2 text-[11px] text-slate-300"><KeyCap>E</KeyCap> Kemaga qaytish</div>
      )}

      {!demoMode && (
        <div className="pointer-events-auto absolute bottom-4 left-4 hidden grid-cols-2 gap-x-5 gap-y-1 rounded-lg border border-white/[0.06] bg-[#050d18]/70 px-3 py-2.5 backdrop-blur md:grid">
          {CONTROLS.map(([key, label]) => <span key={key} className="flex items-center gap-2 text-[10px] text-slate-500"><KeyCap>{key}</KeyCap> {label}</span>)}
        </div>
      )}

      <div className="pointer-events-auto absolute bottom-5 right-5 flex flex-col items-end gap-2">
        {demoMode ? (
          <button onClick={() => { useAppStore.getState().returnToFlight(); setFlight({ paused: false }); navigate('/parvoz'); }} className="btn btn-primary !px-3 !py-2"><ChevronLeft size={14} /> Parvozga qaytish</button>
        ) : (
          <>
            <button onClick={() => { setFlight({ paused: true }); }} className="btn btn-ghost !px-3 !py-2"><Pause size={14} /> Pauza</button>
            <button onClick={() => document.dispatchEvent(new CustomEvent('astrox:toggle-surface-camera'))} className="btn btn-ghost !px-3 !py-2"><Camera size={14} /> {info.cameraMode === 'first' ? 'Uchinchi shaxs' : 'Birinchi shaxs'}</button>
            <button onClick={() => document.dispatchEvent(new CustomEvent('astrox:toggle-map'))} className="btn btn-ghost !px-3 !py-2"><MapIcon size={14} /> Xarita</button>
            {inRover && <button onClick={() => document.dispatchEvent(new CustomEvent('astrox:exit-rover'))} className="btn btn-ghost !px-3 !py-2"><X size={14} /> Roverdan chiqish</button>}
            <button onClick={() => { useAppStore.getState().returnToFlight(); setFlight({ paused: false }); navigate('/parvoz'); }} className="btn btn-primary !px-3 !py-2"><ChevronLeft size={14} /> Kemaga qaytish</button>
          </>
        )}
      </div>

      {!demoMode && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-[9px] uppercase tracking-widest text-slate-600">
          <Radar size={10} className="inline" /> SURFACE-SIM · <Compass size={10} className="inline" /> {formatNumber(info.position[0])} / {formatNumber(info.position[2])} · <Microscope size={10} className="inline" /> {samples.length} namuna
        </div>
      )}

      {flight.paused && (
        <div className="pointer-events-auto absolute inset-0 z-40 grid place-items-center bg-[#02050b]/80 backdrop-blur-md">
          <div className="glass-strong w-[min(380px,90vw)] p-6 text-center">
            <Pause className="mx-auto mb-3 text-cyan-300" size={30} />
            <h2 className="font-display text-xl text-white">Tadqiqot to‘xtatildi</h2>
            <p className="mt-2 text-[12px] text-slate-400">Davom etish uchun tugmani bosing.</p>
            <button onClick={() => setFlight({ paused: false })} className="btn btn-primary mt-5 w-full"><Play size={15} /> Davom etish</button>
            {!demoMode && <button onClick={() => { setFlight({ paused: false }); navigate('/missiyalar'); }} className="btn btn-ghost mt-3 w-full">Missiyalar ro‘yxati</button>}
          </div>
        </div>
      )}
      {mapOpen && <MiniMap info={info} planet={planet} />}
      <div className="pointer-events-none absolute right-4 bottom-32 hidden font-mono text-[9px] uppercase tracking-widest text-slate-700 lg:block">
        <CarFront size={10} className="inline" /> ROVER · R
      </div>
    </div>
  );
}
