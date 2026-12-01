import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, ArrowUpRight, Bot, Compass, Gauge, Globe2, Map, Microscope, Orbit, Radar, Rocket, Satellite, Trophy, Waves } from 'lucide-react';
import { GlassPanel, SectionTitle } from '@/components/ui/GlassPanel';
import { ProgressBar, Stat, StatusDot } from '@/components/ui/Indicators';
import { DemoHero } from '@/components/demo/DemoHero';
import { PLANETS } from '@/data/planets';
import { SHIP_MAP } from '@/data/ships';
import { CHAPTERS, MISSION_MAP, MISSIONS } from '@/data/missions';
import { useAppStore } from '@/store/useAppStore';
import { formatNumber } from '@/utils/math';
import type { MissionData } from '@/types';

function FullDashboard() {
  const navigate = useNavigate();
  const shipId = useAppStore((s) => s.shipId);
  const shipName = useAppStore((s) => s.shipName);
  const location = useAppStore((s) => s.location);
  const flight = useAppStore((s) => s.flight);
  const discovered = useAppStore((s) => s.discovered);
  const completed = useAppStore((s) => s.completedMissions);
  const samples = useAppStore((s) => s.samples);
  const xp = useAppStore((s) => s.xp);
  const events = useAppStore((s) => s.events);
  const activeMissionId = useAppStore((s) => s.activeMissionId);
  const setSelected = useAppStore((s) => s.setSelectedPlanet);
  const ship = SHIP_MAP[shipId] ?? SHIP_MAP.explorer;

  const completedSet = useMemo(() => new Set(completed), [completed]);
  const discoveredSet = useMemo(() => new Set(discovered), [discovered]);
  const isCompleted = (id: string) => completedSet.has(id);
  const isAvailable = (m: MissionData) =>
    !isCompleted(m.id)
    && (!m.unlockPlanet || discoveredSet.has(m.unlockPlanet))
    && !(m.prerequisites ?? []).some((id) => !completedSet.has(id));

  const activeMission = (activeMissionId && MISSION_MAP[activeMissionId] && isAvailable(MISSION_MAP[activeMissionId]) ? MISSION_MAP[activeMissionId] : null)
    ?? MISSIONS.find(isAvailable)
    ?? null;
  const nextLevel = Math.max(100, Math.ceil(xp / 100) * 100);
  const displayPlanets = PLANETS;
  const campaignProgress = (completed.length / MISSIONS.length) * 100;
  const chapterLabel = activeMission ? CHAPTERS[activeMission.chapter].title : 'Kampaniya yakunlangan';

  const quickActions = [
    { label: 'Koinotni ochish', path: '/koinot', icon: Orbit, accent: 'cyan' },
    { label: 'Kemani sozlash', path: '/kema', icon: Rocket, accent: 'solar' },
    { label: 'Parvozga o‘tish', path: '/parvoz', icon: Gauge, accent: 'cyan' },
    { label: 'AstroGuide', path: '/astroguide', icon: Bot, accent: 'plain' },
  ];

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <div className="relative mb-8 overflow-hidden rounded-2xl border border-cyan-400/15 bg-gradient-to-r from-[#071426] via-[#08111e] to-[#0a1422] px-6 py-8 md:px-9 md:py-10">
        <div className="grid-bg absolute inset-0 opacity-30" />
        <div className="absolute -right-12 -top-24 h-80 w-80 rounded-full bg-cyan-500/[0.09] blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">MISSION CONTROL · ASTROX</p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white md:text-5xl">Koinot sizni kutmoqda</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400">Kemani tanlang, Quyosh tizimida uching va sayyoralar sirtida ilmiy tadqiqot olib boring.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={() => navigate('/kema')} className="btn btn-primary"><Rocket size={15} /> Parvozga tayyorlanish</button>
              <button onClick={() => navigate('/koinot')} className="btn btn-ghost"><Orbit size={15} /> Koinotni kashf etish</button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="FAQAT KASHF" value={discovered.length} unit={`/${PLANETS.length}`} accent />
            <Stat label="BAJARILGAN" value={completed.length} unit={`/${MISSIONS.length}`} />
            <Stat label="NAMUNA" value={samples.length} unit="dona" />
            <Stat label="TAJRIBA" value={formatNumber(xp)} unit="XP" accent />
          </div>
        </div>
      </div>

      <SectionTitle eyebrow="UMUMIY KO‘RINISH" title="Boshqaruv paneli" subtitle="Kema, joylashuv va missiyalar bo‘yicha jonli ma’lumotlar." />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <GlassPanel eyebrow="JORIY KEMA" title={shipName} actions={<Rocket size={16} className="text-cyan-300/70" />}>
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-xl border border-cyan-300/25 bg-cyan-400/[0.06]"><Rocket size={28} className="text-cyan-200" /></div>
            <div>
              <p className="font-display text-sm text-white">{ship.className}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">{ship.role}</p>
              <div className="mt-2 flex items-center gap-2"><StatusDot active color="#4de3ff" /><span className="font-mono text-[9px] uppercase text-emerald-300">Texnik holat yaxshi</span></div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Stat label="Tezlik reytingi" value={ship.speed} unit="/100" />
            <Stat label="Yoqilg‘i zaxirasi" value={ship.fuel} unit="%" />
          </div>
          <button onClick={() => navigate('/kema')} className="mt-4 flex items-center gap-1 text-[11px] text-cyan-300/80 hover:text-cyan-100">Kemani sozlash <ArrowUpRight size={12} /></button>
        </GlassPanel>

        <GlassPanel eyebrow="JOYLASHUV" title={location} actions={<Satellite size={16} className="text-cyan-300/70" />}>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Parvoz holati" value={flight.status === 'flying' ? 'Parvozda' : flight.status === 'landed' ? 'Sirt rejimi' : flight.status === 'landing' ? 'Qo‘nish' : 'Tayyor'} />
            <Stat label="Tezlik" value={formatNumber(flight.speed)} unit="km/s" accent />
            <Stat label="Yoqilg‘i" value={Math.round(flight.fuel)} unit="%" />
            <Stat label="Manzil" value={flight.destination ? PLANETS.find((p) => p.id === flight.destination)?.name ?? '—' : 'Tanlanmagan'} />
          </div>
          <div className="mt-4"><ProgressBar value={flight.fuel} label="YOQILG‘I ZAXIRASI" color={flight.fuel < 20 ? '#ff6b73' : '#ffb765'} /></div>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-slate-500"><Radar size={12} className="text-cyan-300" /> Navigatsiya tizimi ishlamoqda</div>
        </GlassPanel>

        <GlassPanel eyebrow="JORIY MISSIYA" title={activeMission?.title ?? 'Barcha missiyalar bajarildi'} actions={<Trophy size={16} className="text-solar" />}>
          <p className="text-[12px] leading-relaxed text-slate-400">{activeMission?.summary ?? 'Barcha vazifalar yakunlandi. Yangi tadqiqotlar uchun boshqa sayyoraga uching.'}</p>
          <div className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">Kampaniya jarayoni</p>
            <div className="mt-2"><ProgressBar value={campaignProgress} height={4} color="#4de3ff" /></div>
            <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-slate-500">
              <span>{completed.length} / {MISSIONS.length} missiya</span>
              <span className="truncate text-cyan-300/80">{chapterLabel}</span>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {activeMission?.objectives.map((objective) => {
              const current = events[`${objective.type}:${objective.target}`] ?? 0;
              const targetCount = objective.count ?? 1;
              const done = current >= targetCount;
              return (
                <div key={objective.id} className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <StatusDot active={done} color={done ? '#5eead4' : '#4de3ff'} />
                    <span className={`truncate ${done ? 'text-emerald-300/80' : 'text-slate-400'}`}>{objective.label}</span>
                  </div>
                  {targetCount > 1 && <span className="shrink-0 font-mono text-[10px] text-slate-500">{Math.min(current, targetCount)}/{targetCount}</span>}
                </div>
              );
            })}
          </div>
          <button onClick={() => navigate('/missiyalar')} className="mt-5 w-full btn btn-ghost">Barcha missiyalar <ArrowUpRight size={13} /></button>
        </GlassPanel>

        <GlassPanel eyebrow="TADQIQOT" title="Ilmiy yutuqlar" actions={<Microscope size={16} className="text-cyan-300/70" />}>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Namunalar" value={samples.length} unit="dona" />
            <Stat label="Tajriba" value={formatNumber(xp)} unit="XP" accent />
          </div>
          <div className="mt-4"><ProgressBar value={(xp % nextLevel) / nextLevel * 100} label={`KEYINGI DARAJAGA · ${nextLevel} XP`} color="#b98cff" /></div>
          <button onClick={() => navigate('/tadqiqotlar')} className="mt-4 flex items-center gap-1 text-[11px] text-cyan-300/80 hover:text-cyan-100">Tadqiqot jurnali <ArrowUpRight size={12} /></button>
        </GlassPanel>

        <GlassPanel eyebrow="NAVIGATSIYA" title="Yo‘nalish tizimi" actions={<Compass size={16} className="text-cyan-300/70" />}>
          <div className="relative h-28 overflow-hidden rounded-lg border border-white/[0.06] bg-[#050b14]">
            <div className="absolute inset-0 grid-bg opacity-50" />
            <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/25" />
            <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/15" />
            <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-solar shadow-solar" />
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: 'linear' }} className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2">
              <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-300 shadow-glow-sm" />
            </motion.div>
          </div>
          <button onClick={() => navigate('/xarita')} className="mt-4 flex w-full btn btn-ghost"><Map size={14} /> Xaritani ochish</button>
        </GlassPanel>

        <GlassPanel eyebrow="TEZKOR HARAKATLAR" title="Boshqarish" actions={<Activity size={16} className="text-cyan-300/70" />}>
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map(({ label, path, icon: Icon, accent }) => (
              <button key={path} onClick={() => navigate(path)} className={`group flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition hover:-translate-y-0.5 ${accent === 'solar' ? 'border-orange-300/15 bg-orange-400/[0.04] hover:border-orange-300/40' : 'border-white/[0.07] bg-white/[0.02] hover:border-cyan-300/40'}`}>
                <Icon size={18} className={accent === 'solar' ? 'text-orange-200' : 'text-cyan-200'} />
                <span className="text-[11px] text-slate-300 group-hover:text-white">{label}</span>
              </button>
            ))}
          </div>
        </GlassPanel>
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">Osmon jismlari · {displayPlanets.length}</h2>
          <button onClick={() => navigate('/sayyoralar')} className="text-[11px] text-cyan-300/80">Barchasi <ArrowUpRight size={12} className="inline" /></button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {displayPlanets.map((planet) => {
            const found = discovered.includes(planet.id);
            return (
              <button key={planet.id} onClick={() => { setSelected(planet.id); navigate('/koinot'); }} className={`group glass overflow-hidden text-left transition hover:-translate-y-1 ${found ? 'hover:border-cyan-300/40' : 'opacity-60'}`}>
                <div className="relative h-20 overflow-hidden bg-[#050b14]">
                  <div className="planet-orb absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2" style={{ backgroundImage: `url(${planet.texture})` }} />
                  <Waves size={10} className="absolute right-2 top-2 text-cyan-300/40" />
                </div>
                <div className="border-t border-white/[0.06] px-3 py-2">
                  <p className="font-display text-[12px] text-slate-200">{planet.name}</p>
                  <p className="font-mono text-[9px] text-slate-600">{found ? 'KASHF QILINDI' : 'NOMA’LUM'}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-8 flex items-center gap-2 text-[10px] text-slate-600"><Globe2 size={12} /> Ma’lumotlar NASA/USGS/ESA manbalariga asoslangan. Vizual simulyatsiya ta’limiy maqsadga xizmat qiladi.</div>
    </div>
  );
}

export default function Dashboard() {
  const demoMode = useAppStore((s) => s.demoMode);
  return demoMode ? <DemoHero /> : <FullDashboard />;
}
