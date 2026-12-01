import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Check, ChevronRight, Clock, Flag, Lock, MapPin, Target, Trophy, XCircle } from 'lucide-react';
import { GlassPanel, SectionTitle } from '@/components/ui/GlassPanel';
import { ProgressBar, StatusDot } from '@/components/ui/Indicators';
import { BODY_MAP } from '@/data/planets';
import { CHAPTERS, MISSION_MAP, MISSIONS } from '@/data/missions';
import { SHIP_MAP } from '@/data/ships';
import { useAppStore } from '@/store/useAppStore';
import type { MissionChapter, MissionData } from '@/types';

const FILTERS = [
  ['all', 'Barchasi'],
  ['open', 'Ochiq'],
  ['done', 'Bajarilgan'],
] as const;

type Filter = (typeof FILTERS)[number][0];

export default function Missions() {
  const navigate = useNavigate();
  const completed = useAppStore((s) => s.completedMissions);
  const discovered = useAppStore((s) => s.discovered);
  const events = useAppStore((s) => s.events);
  const xp = useAppStore((s) => s.xp);
  const activeMissionId = useAppStore((s) => s.activeMissionId);
  const setActiveMission = useAppStore((s) => s.setActiveMission);
  const [filter, setFilter] = useState<Filter>('all');

  const completedSet = useMemo(() => new Set(completed), [completed]);
  const discoveredSet = useMemo(() => new Set(discovered), [discovered]);

  const isCompleted = useCallback((id: string) => completedSet.has(id), [completedSet]);
  const isAvailable = useCallback((m: MissionData) =>
    !isCompleted(m.id)
    && (!m.unlockPlanet || discoveredSet.has(m.unlockPlanet))
    && !(m.prerequisites ?? []).some((id) => !completedSet.has(id)), [completedSet, discoveredSet, isCompleted]);

  const objectiveDone = (objective: MissionData['objectives'][number]) =>
    (events[`${objective.type}:${objective.target}`] ?? 0) >= (objective.count ?? 1);

  const progress = (m: MissionData) => {
    if (!m.objectives.length) return 0;
    return m.objectives.filter(objectiveDone).length / m.objectives.length;
  };

  const visible = useMemo(() => MISSIONS
    .filter((m) => {
      if (filter === 'all') return true;
      if (filter === 'done') return isCompleted(m.id);
      return isAvailable(m);
    })
    .sort((a, b) => a.order - b.order), [filter, isAvailable, isCompleted]);

  const chapterGroups = useMemo(() => {
    const order: MissionChapter[] = ['inner', 'moons', 'deep'];
    return order.map((chapter) => {
      const missions = visible.filter((m) => m.chapter === chapter);
      const allInChapter = MISSIONS.filter((m) => m.chapter === chapter);
      const doneCount = allInChapter.filter((m) => isCompleted(m.id)).length;
      return { chapter, ...CHAPTERS[chapter], missions, doneCount, totalCount: allInChapter.length };
    }).filter((group) => group.missions.length > 0);
  }, [visible, isCompleted]);

  const selected = (activeMissionId && MISSION_MAP[activeMissionId])
    || visible[0]
    || MISSIONS[0];

  useEffect(() => {
    if (activeMissionId && !MISSION_MAP[activeMissionId]) {
      setActiveMission(null);
    }
  }, [activeMissionId, setActiveMission]);

  const totalXp = completed.reduce((sum, id) => sum + (MISSION_MAP[id]?.xp ?? 0) + (MISSION_MAP[id]?.reward?.xp ?? 0), 0);
  const selectedDone = isCompleted(selected.id);
  const selectedAvailable = isAvailable(selected);
  const selectedActive = activeMissionId === selected.id;
  const missingPrereqs = (selected.prerequisites ?? []).filter((id) => !completedSet.has(id));
  const rewardShip = selected.reward?.unlockShipId ? SHIP_MAP[selected.reward.unlockShipId] : undefined;

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <SectionTitle eyebrow="MISSIYA BOSHQARUVI" title="Missiyalar" subtitle="Vazifalar faqat haqiqiy parvoz va tadqiqot harakatlari bilan bajariladi." />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <GlassPanel eyebrow="JAMI TAJRIBA" title={`${format(xp)} XP`}><p className="text-[11px] text-slate-500">Missiyalardan olingan umumiy tajriba</p></GlassPanel>
        <GlassPanel eyebrow="BAJARILGAN" title={`${completed.length} / ${MISSIONS.length}`}><p className="text-[11px] text-slate-500">Yakunlangan vazifalar soni</p></GlassPanel>
        <GlassPanel eyebrow="OLINGAN MUKOFOT" title={`${format(totalXp)} XP`}><p className="text-[11px] text-slate-500">Bajarilgan missiyalar bo‘yicha</p></GlassPanel>
      </div>

      <div className="mb-4 flex gap-2">
        {FILTERS.map(([id, label]) => (
          <button key={id} onClick={() => setFilter(id)} className={`chip ${filter === id ? 'chip-active' : ''}`}>{label}</button>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          {chapterGroups.map((group) => (
            <div key={group.chapter}>
              <div className="mb-2 flex flex-wrap items-end justify-between gap-2 px-1">
                <div>
                  <p className="font-display text-[13px] font-semibold tracking-wide text-slate-100">{group.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{group.subtitle}</p>
                </div>
                <span className="chip"><Flag size={10} className="text-cyan-300" /> {group.doneCount} / {group.totalCount} bajarilgan</span>
              </div>
              <div className="space-y-2">
                {group.missions.map((m) => {
                  const done = isCompleted(m.id);
                  const open = isAvailable(m);
                  const percent = progress(m) * 100;
                  const active = activeMissionId === m.id;
                  const prereqTitles = (m.prerequisites ?? []).filter((id) => !completedSet.has(id)).map((id) => MISSION_MAP[id]?.title).filter(Boolean);
                  return (
                    <button key={m.id} onClick={() => setActiveMission(m.id)} className={`glass flex w-full items-center gap-4 px-4 py-3 text-left transition ${active ? 'border-cyan-300/40 shadow-glow-sm' : 'hover:border-white/20'}`}>
                      <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg border ${done ? 'border-emerald-300/40 bg-emerald-400/10 text-emerald-300' : open ? 'border-cyan-300/30 bg-cyan-400/[0.07] text-cyan-200' : 'border-white/10 bg-white/[0.02] text-slate-600'}`}>
                        {done ? <Check size={18} /> : open ? <Target size={18} /> : <Lock size={16} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-display text-[13px] font-semibold text-slate-100">{m.title}</p>
                          <div className="flex shrink-0 items-center gap-2">
                            {active && <span className="rounded-full border border-cyan-300/30 bg-cyan-400/[0.08] px-2 py-0.5 font-mono text-[9px] text-cyan-200">FAOL</span>}
                            <span className="font-mono text-[10px] text-solar">+{m.xp + (m.reward?.xp ?? 0)} XP</span>
                          </div>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500">{m.summary}</p>
                        {!done && !open && prereqTitles.length > 0 && (
                          <p className="mt-1 truncate text-[10px] text-amber-200/70">Oldin: {prereqTitles.join(', ')}</p>
                        )}
                        <div className="mt-2"><ProgressBar value={percent} height={3} color={done ? '#5eead4' : '#4de3ff'} /></div>
                      </div>
                      <div className="hidden shrink-0 text-right sm:block">
                        <p className="font-mono text-[9px] text-slate-600">{m.difficulty}</p>
                        <p className="mt-1 flex items-center gap-1 font-mono text-[9px] text-cyan-300/70">{m.planet === 'space' ? 'KOINOT' : BODY_MAP[m.planet].name.toUpperCase()} <ChevronRight size={10} /></p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <GlassPanel eyebrow="MISSIYA TAFSILOTI" title={selected.title} actions={<StatusDot active={selectedDone} color="#5eead4" />}>
            <p className="text-[12px] leading-relaxed text-slate-400">{selected.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip"><Trophy size={10} className="text-solar" /> {selected.xp + (selected.reward?.xp ?? 0)} XP</span>
              <span className="chip"><Clock size={10} className="text-cyan-300" /> {selected.difficulty}</span>
              <span className="chip"><MapPin size={10} className="text-cyan-300" /> {selected.planet === 'space' ? 'Koinot' : BODY_MAP[selected.planet].name}</span>
              {selectedActive && <span className="chip border-cyan-300/30 bg-cyan-400/[0.08] text-cyan-200"><Flag size={10} /> Faol missiya</span>}
            </div>
            <div className="mt-5 space-y-3">
              {selected.objectives.map((objective) => {
                const current = events[`${objective.type}:${objective.target}`] ?? 0;
                const targetCount = objective.count ?? 1;
                const done = current >= targetCount;
                return (
                  <div key={objective.id} className="flex items-start gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${done ? 'border-emerald-300/50 bg-emerald-400/10 text-emerald-300' : 'border-white/20 text-slate-600'}`}>{done ? <Check size={12} /> : <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />}</span>
                    <div className="min-w-0 flex-1">
                      <span className={`text-[12px] ${done ? 'text-emerald-300/80' : 'text-slate-300'}`}>{objective.label}</span>
                      {targetCount > 1 && <p className="mt-0.5 font-mono text-[10px] text-slate-500">{Math.min(current, targetCount)} / {targetCount}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
            {rewardShip && (
              <div className="mt-4 rounded-lg border border-cyan-300/15 bg-cyan-400/[0.05] p-3 text-[11px] text-cyan-100/80">
                Mukofot: <span className="font-semibold text-cyan-200">{rewardShip.name}</span> kemasi ochiladi{selected.reward?.xp ? ` · +${selected.reward.xp} XP` : ''}.
              </div>
            )}
            <div className="mt-4 rounded-lg border border-amber-300/15 bg-amber-400/[0.04] p-3 text-[11px] leading-relaxed text-amber-200/70">Maslahat: {selected.hint}</div>
            {missingPrereqs.length > 0 && (
              <p className="mt-3 flex items-start gap-2 text-[11px] text-slate-500">
                <Lock size={12} className="mt-0.5 shrink-0" />
                <span>Oldingi missiyalar kerak: {missingPrereqs.map((id) => MISSION_MAP[id]?.title ?? id).join(', ')}.</span>
              </p>
            )}
            {!selectedDone && selected.unlockPlanet && !discoveredSet.has(selected.unlockPlanet) && (
              <p className="mt-3 flex items-center gap-2 text-[11px] text-slate-500"><Lock size={12} /> Missiya ochilishi uchun {BODY_MAP[selected.unlockPlanet].name}ni kashf qiling.</p>
            )}
            <div className="mt-5 grid gap-2">
              {!selectedDone && selectedAvailable && (
                selectedActive ? (
                  <button onClick={() => setActiveMission(null)} className="btn btn-ghost w-full"><XCircle size={14} /> Faol missiyani bekor qilish</button>
                ) : (
                  <button onClick={() => setActiveMission(selected.id)} className="btn btn-ghost w-full"><Flag size={14} /> Faol qilish</button>
                )
              )}
              <button onClick={() => navigate(selected.planet === 'space' ? '/kema' : '/xarita')} className="btn btn-primary w-full"><Award size={14} /> Missiyani boshlash</button>
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}

function format(value: number) { return value.toLocaleString('uz-UZ'); }
