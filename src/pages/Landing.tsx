import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownToLine, Camera, CheckCircle2, FlaskConical, Orbit, Radar, Rocket } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { ProgressBar, Stat, StatusDot } from '@/components/ui/Indicators';
import { BODY_MAP } from '@/data/planets';
import { LandingScene } from '@/scenes/LandingScene/LandingScene';
import { OrbitalScene } from '@/scenes/LandingScene/OrbitalScene';
import { audio } from '@/systems/audio/audioManager';
import { getBodyPosition, simClock } from '@/systems/navigation/orbits';
import { useAppStore } from '@/store/useAppStore';
import { clamp } from '@/utils/math';
import type { BodyId, Vec3 } from '@/types';

const PHASES = [
  { title: 'Yondashuv bosqichi', text: 'Kema tanlangan jismga yaqinlashmoqda. Dvigatel quvvati asta-sekin pasaytirilmoqda.' },
  { title: 'Tushish bosqichi', text: 'Past balandlikda tushish amalga oshirilmoqda. Qo‘nish oyoqlari ochildi.' },
  { title: 'Sekinlashish va tegish', text: 'Tortish impulsiv ravishda kamaytirilib, kema relyefga mos holda qo‘ndirilmoqda.' },
  { title: 'Qo‘nish yakunlandi', text: 'Kema xavfsiz tarzda sirtga qo‘ndi. Chiqish eshigi tayyor.' },
];

export default function Landing() {
  const navigate = useNavigate();
  const destination = useAppStore((s) => s.flight.destination);
  const landingTarget = useAppStore((s) => s.flight.landingTarget);
  const flightPosition = useAppStore((s) => s.flight.position);
  const selected = useAppStore((s) => s.selectedPlanet);
  const beginLanding = useAppStore((s) => s.beginLanding);
  const bodyId: BodyId = landingTarget ?? destination ?? selected;
  const planet = BODY_MAP[bodyId];
  const finishLanding = useAppStore((s) => s.finishLanding);
  const landInAtmosphere = useAppStore((s) => s.landInAtmosphere);
  const returnToFlight = useAppStore((s) => s.returnToFlight);
  const recordOrbit = useAppStore((s) => s.recordOrbit);
  const addToast = useAppStore((s) => s.addToast);
  const demoMode = useAppStore((s) => s.demoMode);
  const atmospheric = demoMode && !planet.walkable;
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState(0);
  const [complete, setComplete] = useState(false);
  const autoContinued = useRef(false);
  const atmosContinued = useRef(false);

  const approach = useMemo<Vec3>(() => {
    const target = getBodyPosition(bodyId, simClock.value);
    const dx = flightPosition[0] - target.x;
    const dy = flightPosition[1] - target.y;
    const dz = flightPosition[2] - target.z;
    const length = Math.hypot(dx, dy, dz);
    if (length < 0.01) return [12, 14, 16];
    return [
      (dx / length) * clamp(length, 10, 26),
      clamp(dy + planet.radius, 9, 20),
      (dz / length) * clamp(length, 10, 26),
    ];
    // Approach direction is captured once when the descent starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bodyId]);

  useEffect(() => {
    if (!landingTarget) beginLanding(bodyId);
  }, [bodyId, landingTarget, beginLanding]);

  const handleProgress = useCallback((value: number) => {
    setProgress((previous) => (value > 0.995 || Math.abs(previous - value) > 0.025 ? value : previous));
    if (value > 0.995) setComplete(true);
  }, []);

  useEffect(() => {
    if (complete && planet.walkable) audio.playLand();
  }, [complete, planet.walkable]);

  const finishAtmosphere = useCallback(() => {
    if (atmosContinued.current) return;
    atmosContinued.current = true;
    landInAtmosphere(bodyId);
    navigate('/tadqiqotlar');
  }, [bodyId, landInAtmosphere, navigate]);

  useEffect(() => {
    if (!atmospheric || atmosContinued.current || progress <= 0.995) return;
    const timer = window.setTimeout(finishAtmosphere, 950);
    return () => window.clearTimeout(timer);
  }, [atmospheric, progress, finishAtmosphere]);

  useEffect(() => {
    if (!planet.walkable || autoContinued.current || progress <= 0.995) return;
    autoContinued.current = true;
    const timer = window.setTimeout(() => {
      finishLanding(bodyId);
      navigate('/sirt');
    }, 950);
    return () => window.clearTimeout(timer);
  }, [progress, bodyId, planet.walkable, finishLanding, navigate]);

  const orbitalComplete = () => {
    recordOrbit(bodyId);
    addToast({ title: 'Kuzatuv yakunlandi', text: `${planet.name} atmosferasi va orbital ma’lumotlari qayd olindi.`, kind: 'success' });
    returnToFlight();
    navigate('/parvoz');
  };

  const descentPhases = [
    `${planet.name}ga yondashuv`,
    'Bulut qatlamiga kirish',
    'Atmosfera namunasi olindi',
  ];
  const observationPhases = [
    `${planet.name}ga yondashuv`,
    `${planet.name} atmosferasi tahlili`,
    'Orbital kuzatuv yakunlandi',
  ];
  const phaseTitle = atmospheric
    ? descentPhases[Math.min(phase, 2)]
    : planet.walkable
      ? (phase === 1 && !planet.hasAtmosphere ? 'Atmosferasiz tushish' : PHASES[phase].title)
      : observationPhases[Math.min(phase, 2)];
  const phaseText = atmospheric
    ? `Qattiq sirt yo‘q: zond ${planet.atmosphere.toLowerCase()} tarkibini va bulut tuzilmasini o‘lchaydi. Bu Galileo zondining Yupiter atmosferasiga kirishiga o‘xshash ta’limiy simulyatsiya.`
    : planet.walkable
      ? (phase === 1 && !planet.hasAtmosphere ? 'Atmosfera yo‘q: faqat dvigatel bilan sekinlashish va issiqlik qalqoni ishlatilmaydi.' : PHASES[phase].text)
      : `Bu jismda qattiq sirt yo‘q. Kema ${planet.atmosphere.toLowerCase()} tarkibini va bulut/halqa tuzilmasini orbitadan o‘rganadi.`;

  return (
    <div className="relative h-[calc(100vh-3.5rem)] min-h-[620px] overflow-hidden bg-void">
      {planet.walkable ? (
        <LandingScene planetId={bodyId} approach={approach} onPhase={setPhase} onProgress={handleProgress} />
      ) : (
        <OrbitalScene planetId={bodyId} onPhase={setPhase} onProgress={handleProgress} />
      )}
      <div className="pointer-events-none absolute inset-0 vignette" />

      <div className="absolute left-4 top-4 z-10 w-[min(330px,calc(100vw-2rem))] md:left-7 md:top-6">
        <GlassPanel
          eyebrow={atmospheric ? 'ATMOSFERAGA QO‘NISH' : planet.walkable ? 'QO‘NISH KETMA-KETLIGI' : 'ORBITAL KUZATUV'}
          title={phaseTitle}
          accent={planet.walkable || atmospheric ? 'solar' : 'cyan'}
        >
          <p className="text-[12px] leading-relaxed text-slate-400">{phaseText}</p>
          <div className="mt-4"><ProgressBar value={progress * 100} color={planet.walkable || atmospheric ? '#ffb765' : '#4de3ff'} label="KETMA-KETLIK" /></div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {planet.walkable ? (
              <>
                <Stat label="Balandlik" value={Math.max(0, Math.round((1 - progress) * 4200))} unit="m" />
                <Stat label="Tezlik" value={Math.max(0, Math.round((1 - progress) * 780))} unit="km/s" accent />
              </>
            ) : atmospheric ? (
              <>
                <Stat label="Chuqurlik" value={Math.round(progress * 120)} unit="km" />
                <Stat label="Namuna" value={Math.round(progress * 100)} unit="%" accent />
              </>
            ) : (
              <>
                <Stat label="Orbita balandligi" value={Math.round(planet.radius * 8200)} unit="km" />
                <Stat label="Kuzatuv" value={Math.round(progress * 100)} unit="%" accent />
              </>
            )}
            <Stat label="Tortishish" value={planet.gravity} unit="m/s²" />
            <Stat label="Muhit" value={planet.hasAtmosphere ? 'Atmosfera' : 'Vakuum'} />
          </div>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-slate-500">
            <StatusDot active color={planet.walkable || atmospheric ? '#ffb765' : '#4de3ff'} />
            <span className="font-mono uppercase tracking-wider">
              {planet.walkable
                ? (phase < 3 ? 'TIZIMLAR FAOL' : 'QO‘NISH TUGALLANDI')
                : atmospheric
                  ? (phase < 2 ? 'ZOND TUSHMOQDA' : 'NAMUNA QAYD OLINDI')
                  : (phase < 2 ? 'KUZATUV FAOL' : 'MA’LUMOTLAR QAYD OLINDI')}
            </span>
          </div>
        </GlassPanel>
      </div>

      <div className="absolute bottom-5 right-5 z-10 flex flex-col items-end gap-2">
        {planet.walkable ? (
          demoMode ? (
            <button onClick={() => { autoContinued.current = true; finishLanding(bodyId); navigate('/sirt'); }} className="btn btn-solar">
              <CheckCircle2 size={15} /> Sirtga o‘tish
            </button>
          ) : (
            <button disabled={!complete} onClick={() => { autoContinued.current = true; finishLanding(bodyId); navigate('/sirt'); }} className="btn btn-solar">
              {complete ? <CheckCircle2 size={15} /> : <ArrowDownToLine size={15} />} {complete ? 'Astronavt chiqishi' : 'Qo‘nish davom etmoqda'}
            </button>
          )
        ) : atmospheric ? (
          <button onClick={finishAtmosphere} className="btn btn-solar wow-shine">
            <FlaskConical size={15} /> Natijani ko‘rish
          </button>
        ) : (
          <button onClick={orbitalComplete} className="btn btn-primary"><Camera size={15} /> Kuzatuvni yakunlash</button>
        )}
        <button onClick={() => { returnToFlight(); navigate('/parvoz'); }} className="btn btn-ghost"><Rocket size={14} /> Parvozga qaytish</button>
      </div>

      <div className="pointer-events-none absolute bottom-5 left-5 hidden font-mono text-[9px] uppercase leading-relaxed tracking-widest text-slate-600 md:block">
        <p><Radar size={10} className="inline" /> LANDING SEQUENCE · {planet.latin.toUpperCase()}</p>
        <p><Orbit size={10} className="inline" /> {atmospheric ? 'ATMOSFERAGA QO‘NISH' : planet.walkable ? 'SIRTGA QO‘NISH' : 'ORBITAL MISSIYA'}</p>
        <p>※ Qo‘nish va muhit vizual simulyatsiyadir.</p>
      </div>
    </div>
  );
}
