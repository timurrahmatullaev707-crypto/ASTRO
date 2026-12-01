import { BarChart3, Boxes, CheckCircle2, Gauge, Globe2, Lock, Medal, Microscope, Radar, Rocket, TrendingUp, Trophy } from 'lucide-react';
import { GlassPanel, SectionTitle } from '@/components/ui/GlassPanel';
import { ProgressBar, Stat, StatusDot } from '@/components/ui/Indicators';
import { PLANETS, SURFACE_POINTS } from '@/data/planets';
import { MISSIONS } from '@/data/missions';
import { SHIPS } from '@/data/ships';
import { ACHIEVEMENTS } from '@/data/achievements';
import { BASE_MODULES } from '@/data/baseModules';
import { useAppStore } from '@/store/useAppStore';

export default function Statistics() {
  const xp = useAppStore((s) => s.xp);
  const discovered = useAppStore((s) => s.discovered);
  const completed = useAppStore((s) => s.completedMissions);
  const samples = useAppStore((s) => s.samples);
  const events = useAppStore((s) => s.events);
  const flight = useAppStore((s) => s.flight);
  const shipId = useAppStore((s) => s.shipId);
  const achievements = useAppStore((s) => s.achievements);
  const baseModules = useAppStore((s) => s.baseModules);
  const ship = SHIPS.find((s) => s.id === shipId) ?? SHIPS[0];
  const level = Math.max(1, Math.floor(xp / 200) + 1);
  const unlockedAchievements = ACHIEVEMENTS.filter((a) => achievements.includes(a.id)).length;
  const builtModules = BASE_MODULES.filter((m) => baseModules.includes(m.id)).length;
  const planetStats = PLANETS.map((planet) => {
    const points = SURFACE_POINTS.filter((point) => point.planet === planet.id);
    const visitedPoints = points.filter((point) => (events[`visit:${point.id}`] ?? 0) > 0).length;
    const landings = events[`event:land:${planet.id}`] ?? 0;
    const total = points.length;
    const value = discovered.includes(planet.id) && total > 0
      ? Math.min(100, Math.round(((visitedPoints + landings) / total) * 100))
      : 0;
    return { id: planet.id, name: planet.name, color: planet.accent, value, visitedPoints, landings, total };
  });

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <SectionTitle eyebrow="TIZIM ANALITIKASI" title="Statistikalar" subtitle="Faoliyat, kashfiyotlar va tadqiqot natijalari bo‘yicha ko‘rsatkichlar." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <GlassPanel eyebrow="DARAJAA" title={`${level}-daraja`} actions={<Medal size={16} className="text-solar" />}>
          <p className="font-mono text-2xl font-semibold text-white">{xp.toLocaleString('uz-UZ')} <span className="text-xs text-slate-500">XP</span></p>
          <div className="mt-3"><ProgressBar value={(xp % 200) / 2} label="KEYINGI DARAJAGA" color="#b98cff" /></div>
        </GlassPanel>
        <GlassPanel eyebrow="PARVOZ" title={Math.round(flight.traveled).toLocaleString('uz-UZ') + ' u'} actions={<Rocket size={16} className="text-cyan-300/70" />}>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Stat label="Tezlik" value={Math.round(flight.speed)} unit="km/s" />
            <Stat label="Yoqilg‘i" value={Math.round(flight.fuel)} unit="%" accent />
          </div>
        </GlassPanel>
        <GlassPanel eyebrow="KASHFIYOT" title={`${discovered.length}/${PLANETS.length}`} actions={<Globe2 size={16} className="text-cyan-300/70" />}>
          <div className="mt-3"><ProgressBar value={(discovered.length / PLANETS.length) * 100} label="XARITA QAMROVI" color="#4de3ff" /></div>
        </GlassPanel>
        <GlassPanel eyebrow="MISSIYALAR" title={`${completed.length}/${MISSIONS.length}`} actions={<TrendingUp size={16} className="text-cyan-300/70" />}>
          <div className="mt-3"><ProgressBar value={(completed.length / MISSIONS.length) * 100} label="YAKUNLANISH" color="#5eead4" /></div>
        </GlassPanel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_380px]">
        <GlassPanel eyebrow="O‘RGANISH FOIZI (HAQIQIY)" title="Osmon jismlari bo‘yicha" actions={<BarChart3 size={16} className="text-cyan-300/70" />}>
          <p className="mb-3 text-[10px] leading-relaxed text-slate-600">Hisoblash: (tashrif qilingan sirt nuqtalari + qo‘nishlar) ÷ jami nuqtalar × 100. Kashf qilinmagan yoki sirt nuqtasi bo‘lmagan jismlar 0%.</p>
          <div className="space-y-4 pt-2">
            {planetStats.map((planet) => (
              <div key={planet.id}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate text-slate-300">{planet.name}</span>
                  <span className="shrink-0 whitespace-nowrap font-mono text-[10px] text-slate-500">
                    {planet.value}% <span className="text-slate-600">· {planet.visitedPoints} nuqta + {planet.landings} qo‘nish / {planet.total}</span>
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.05]">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${planet.value}%`, background: `linear-gradient(90deg, ${planet.color}70, ${planet.color})` }} />
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
        <div className="space-y-4">
          <GlassPanel eyebrow="KEMA PROFILI" title={ship.name} actions={<Gauge size={16} className="text-cyan-300/70" />}>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Tezlik" value={ship.speed} unit="/100" />
              <Stat label="Chaqqonlik" value={ship.agility} unit="/100" />
              <Stat label="Yoqilg‘i" value={ship.fuel} unit="/100" />
              <Stat label="Yuk" value={ship.cargo} unit="/100" />
            </div>
          </GlassPanel>
          <GlassPanel eyebrow="TADQIQOT" title="Jurnal holati" actions={<Microscope size={16} className="text-cyan-300/70" />}>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Namunalar" value={samples.length} unit="dona" accent />
              <Stat label="Qo‘nishlar" value={Object.keys(events).filter((k) => k.startsWith('event:land:')).length} unit="marta" />
              <Stat label="Orbital kuzatuv" value={Object.keys(events).filter((k) => k.startsWith('event:orbit:')).length} unit="marta" />
              <Stat label="Tadbirlar" value={Object.keys(events).length} unit="jami" />
            </div>
          </GlassPanel>
          <GlassPanel eyebrow="YUTUQLAR" title={`${unlockedAchievements}/${ACHIEVEMENTS.length}`} actions={<Trophy size={16} className="text-solar" />}>
            <div className="space-y-1.5">
              {ACHIEVEMENTS.map((achievement) => {
                const unlocked = achievements.includes(achievement.id);
                return (
                  <div key={achievement.id} className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 ${unlocked ? 'border-emerald-300/20 bg-emerald-400/[0.04]' : 'border-white/[0.06] bg-white/[0.01] opacity-60'}`}>
                    <span className={`mt-0.5 shrink-0 ${unlocked ? 'text-emerald-300/80' : 'text-slate-600'}`}>
                      {unlocked ? <CheckCircle2 size={13} /> : <Lock size={13} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[11px] text-slate-200">{achievement.title}</span>
                      <span className="block text-[10px] leading-relaxed text-slate-500">{achievement.description}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[9px] text-slate-600">{unlocked ? 'OCHILDI' : 'QULFLANGAN'}</span>
                  </div>
                );
              })}
            </div>
          </GlassPanel>
          <GlassPanel eyebrow="BAZA QURILMALARI" title={`${builtModules}/${BASE_MODULES.length}`} actions={<Boxes size={16} className="text-cyan-300/70" />}>
            <div className="mt-3"><ProgressBar value={(builtModules / BASE_MODULES.length) * 100} label="QURILGAN MODULLAR" color="#ffb765" /></div>
          </GlassPanel>
          <GlassPanel eyebrow="TIZIM" title="Hodisalar monitori" accent="plain">
            <div className="space-y-2">
              {['Navigatsiya', 'Telemetriya', 'Hayotni qo‘llab-quvvatlash', 'Tadqiqot uskunalari'].map((item) => (
                <div key={item} className="flex items-center justify-between text-[11px]"><span className="text-slate-400">{item}</span><span className="flex items-center gap-1.5 text-emerald-300/80"><StatusDot active color="#5eead4" /> NORMAL</span></div>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-2 text-[10px] text-slate-600"><Radar size={12} /> Ma’lumotlar mahalliy simulyatsiya jurnalidan olinadi.</p>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
