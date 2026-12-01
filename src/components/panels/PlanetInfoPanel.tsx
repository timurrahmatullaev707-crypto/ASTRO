import { useMemo } from 'react';
import {
  Activity, AlertTriangle, ArrowUpRight, Camera, Clock, Crosshair, Gauge, History,
  Info, MapPin, Rocket, Satellite, Sparkles, Thermometer, type LucideIcon,
} from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { ProgressBar, Stat } from '@/components/ui/Indicators';
import { BODY_MAP } from '@/data/planets';
import { MISSIONS } from '@/data/missions';
import { getBodyPosition, simClock } from '@/systems/navigation/orbits';
import { useAppStore } from '@/store/useAppStore';
import { formatNumber } from '@/utils/math';
import type { PlanetData } from '@/types';

interface Props {
  planet: PlanetData;
  onFly: () => void;
  onLand: () => void;
  onOrbit: () => void;
}

function InfoRow({ icon: Icon, label, children }: {
  icon: LucideIcon; label: string; children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
      <Icon size={13} className="mt-0.5 shrink-0 text-cyan-300/80" />
      <span><b className="font-medium text-slate-300">{label}:</b> {children}</span>
    </div>
  );
}

export function PlanetInfoPanel({ planet, onFly, onLand, onOrbit }: Props) {
  const discovered = useAppStore((s) => s.discovered);
  const demoMode = useAppStore((s) => s.demoMode);
  const completed = useAppStore((s) => s.completedMissions);
  const planetMissions = MISSIONS.filter((m) => m.planet === planet.id);
  const doneCount = planetMissions.filter((m) => completed.includes(m.id)).length;
  const isDiscovered = discovered.includes(planet.id);
  const parent = planet.parent ? BODY_MAP[planet.parent] : null;

  const orbitDot = useMemo(() => {
    const bodyPosition = getBodyPosition(planet.id, simClock.value);
    const parentPosition = planet.parent ? getBodyPosition(planet.parent, simClock.value) : null;
    const x = bodyPosition.x - (parentPosition?.x ?? 0);
    const z = bodyPosition.z - (parentPosition?.z ?? 0);
    const scale = planet.parent ? 8 : 120;
    return {
      left: `${50 + Math.max(-42, Math.min(42, (x / scale) * 42))}%`,
      top: `${50 + Math.max(-42, Math.min(42, (z / scale) * 42))}%`,
    };
  }, [planet.id, planet.parent]);

  const kindLabel = planet.kind === 'gas'
    ? 'Gaz giganti'
    : planet.kind === 'ice'
      ? 'Muz giganti'
      : planet.kind === 'moon'
        ? 'Tabiiy yo‘ldosh'
        : 'Toshli sayyora';

  // Demo kunida faqat “ma’lumot → harakat” zanjiri ko‘rinadi.
  if (demoMode) {
    return (
      <GlassPanel
        eyebrow="REAL MA’LUMOT · NASA/USGS/ESA"
        title={`${planet.name} · ${planet.latin}`}
        className="w-full"
        actions={<span className="chip chip-active"><Crosshair size={11} /> TANLANGAN</span>}
      >
        <p className="text-[12px] leading-relaxed text-slate-300">{planet.description}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Stat label="Diametri" value={formatNumber(planet.diameterKm)} unit="km" />
          <Stat label="Quyoshdan" value={planet.distanceAu} unit="AU" />
          <Stat label="Tortishish" value={planet.gravity} unit="m/s²" accent />
          <Stat label="Harorat" value={planet.meanTempC} unit="°C" />
        </div>
        <div className="mt-4 space-y-2 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
          <InfoRow icon={Gauge} label="Sirt">{planet.surface}</InfoRow>
          <InfoRow icon={Info} label="Atmosfera">{planet.atmosphere}</InfoRow>
          <p className="text-[11px] leading-relaxed text-slate-300">
            <b className="font-medium text-cyan-200">Qo‘nish:</b>{' '}
            {planet.walkable
              ? 'qattiq sirt bor — sirtga chiqib namuna olish mumkin'
              : 'qattiq sirt yo‘q — zond atmosferaga tushadi, bulutdan namuna olinadi'}
          </p>
        </div>
        {planet.hazard && <p className="mt-3 flex items-center gap-1.5 text-[10px] text-amber-200/70"><AlertTriangle size={12} /> {planet.hazard}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={onFly} className="btn btn-primary flex-1"><Rocket size={14} /> Uchish</button>
          <button onClick={onLand} className="btn btn-solar flex-1 wow-shine">
            {planet.walkable ? <ArrowUpRight size={14} /> : <Camera size={14} />}
            {planet.walkable ? 'Qo‘nish' : 'Atmosferaga qo‘nish'}
          </button>
        </div>
        <p className="mt-3 font-mono text-[9px] leading-relaxed text-slate-600">Vizual sirt ta’limiy rekonstruksiya · orbita soddalashtirilgan.</p>
      </GlassPanel>
    );
  }

  return (
    <GlassPanel
      eyebrow={isDiscovered ? 'KASHF QILINGAN JISM' : 'YANGI JISM'}
      title={`${planet.name} · ${planet.latin}`}
      className="w-full"
      actions={<span className="chip chip-active"><Crosshair size={11} /> TANLANGAN</span>}
    >
      <div className="max-h-[calc(100vh-8rem)] space-y-3 overflow-y-auto pr-1">
        <p className="text-[12px] leading-relaxed text-slate-400">{planet.description}</p>

        <div className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5">
          <div className="planet-orb h-12 w-12 shrink-0" style={{ backgroundImage: `url(${planet.texture})` }} />
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[9px] uppercase tracking-wider text-slate-500">SIRT XARITASI</p>
            <p className="mt-0.5 truncate text-[11px] text-slate-300">{planet.surfaceTexture ? 'Multi-tekstura relyef modeli' : 'Atmosfera modeli'}</p>
          </div>
          <span className="chip !py-1">{kindLabel}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Stat label="Diametri" value={formatNumber(planet.diameterKm)} unit="km" />
          <Stat label="Massasi" value={planet.massText} />
          <Stat label="Tortishish" value={planet.gravity} unit="m/s²" accent />
          <Stat label="O‘rtacha harorat" value={planet.meanTempC} unit="°C" />
          <Stat label="Harorat oralig‘i" value={`${planet.tempMin}…${planet.tempMax}`} unit="°C" />
          <Stat label="Quyoshdan masofa" value={planet.distanceAu} unit="AU" />
          <Stat label="Aylanish davri" value={formatNumber(Math.abs(planet.rotationHours), 1)} unit="soat" />
          <Stat label="Orbita davri" value={formatNumber(planet.orbitalDays, 1)} unit="kun" />
          <Stat label="Tabiiy yo‘ldoshlar" value={planet.knownMoons} />
          <Stat label="Qo‘nish" value={planet.walkable ? 'Mumkin' : 'Yo‘q'} accent={planet.walkable} />
        </div>

        <div className="relative h-20 overflow-hidden rounded-lg border border-white/[0.06] bg-[#040a12]">
          <div className="absolute inset-0 grid-bg opacity-40" />
          <div className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/25" />
          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-solar shadow-solar" />
          <div className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ ...orbitDot, background: planet.accent, boxShadow: `0 0 10px ${planet.accent}` }} />
          <span className="absolute bottom-1.5 right-2 font-mono text-[8px] uppercase tracking-widest text-slate-600">
            {parent ? `${parent.name} atrofida` : 'Quyosh atrofida'} · {formatNumber(planet.orbitRadius, 1)} u
          </span>
        </div>

        <div className="space-y-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
          <InfoRow icon={Info} label="Atmosfera">{planet.atmosphere}</InfoRow>
          <InfoRow icon={MapPin} label="Ota jism">{parent ? `${parent.name} (${parent.latin})` : 'Quyosh'}</InfoRow>
          <InfoRow icon={Gauge} label="Sirt">{planet.surface}</InfoRow>
          <InfoRow icon={Thermometer} label="Muhit">{planet.hasAtmosphere ? 'Atmosfera mavjud' : 'Atmosferasiz / vakuum'}</InfoRow>
          {planet.hazard && <InfoRow icon={AlertTriangle} label="Xavf">{planet.hazard}</InfoRow>}
        </div>

        <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
          <p className="flex items-center gap-2 text-[11px] font-medium text-slate-200"><History size={13} className="text-cyan-300/80" /> Tadqiqot tarixi</p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{planet.history}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {planet.missionLog.map((mission) => <span key={mission} className="chip !py-0.5"><Satellite size={9} className="text-cyan-300" /> {mission}</span>)}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {planet.facts.map((fact) => <span key={fact} className="chip"><Sparkles size={10} className="text-cyan-300" /> {fact}</span>)}
        </div>

        {planet.note && <p className="text-[10px] leading-relaxed text-amber-200/60">※ {planet.note}</p>}

        {planetMissions.length > 0 && (
          <ProgressBar value={(doneCount / planetMissions.length) * 100} label={`Missiyalar: ${doneCount}/${planetMissions.length}`} color="#ffb765" />
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <button onClick={onFly} className="btn btn-primary flex-1"><Rocket size={14} /> Uchish</button>
          {planet.walkable ? (
            <button onClick={onLand} className="btn btn-solar flex-1"><ArrowUpRight size={14} /> Qo‘nish</button>
          ) : (
            <button onClick={onOrbit} className="btn btn-ghost flex-1"><Camera size={14} /> Orbital kuzatuv</button>
          )}
        </div>
        <p className="flex items-center gap-1.5 font-mono text-[9px] leading-relaxed text-slate-600">
          <Activity size={10} className="inline" />
          <Clock size={10} className="inline" />
          {planet.walkable ? 'Sirt muhiti ta’limiy vizual rekonstruksiya.' : 'Qattiq sirt yo‘q — faqat orbital va atmosferaviy kuzatuv.'}
        </p>
      </div>
    </GlassPanel>
  );
}
