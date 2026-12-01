import { Target } from 'lucide-react';
import { ProgressBar } from '@/components/ui/Indicators';
import { MISSIONS, MISSION_MAP } from '@/data/missions';
import { useAppStore } from '@/store/useAppStore';

function isAvailable(id: string, completed: string[], discovered: string[]) {
  const mission = MISSION_MAP[id];
  if (!mission || completed.includes(id)) return false;
  if (mission.unlockPlanet && !discovered.includes(mission.unlockPlanet)) return false;
  return !mission.prerequisites?.some((p) => !completed.includes(p));
}

/** Read-only campaign tracker shared by flight and surface HUDs. */
export function ActiveMissionTracker({ compact = false }: { compact?: boolean }) {
  const activeId = useAppStore((s) => s.activeMissionId);
  const completed = useAppStore((s) => s.completedMissions);
  const discovered = useAppStore((s) => s.discovered);
  const events = useAppStore((s) => s.events);

  const recommended = MISSIONS.find((m) => isAvailable(m.id, completed, discovered));
  const mission = (activeId && isAvailable(activeId, completed, discovered) ? MISSION_MAP[activeId] : null) ?? recommended;
  if (!mission) {
    return (
      <div className="hud-frame px-3 py-2">
        <p className="eyebrow"><Target size={10} className="mr-1 inline" /> CAMPAIGN</p>
        <p className="mt-1 text-[11px] text-emerald-300">Barcha missiyalar yakunlandi.</p>
      </div>
    );
  }

  const done = mission.objectives.filter((o) => (events[`${o.type}:${o.target}`] ?? 0) >= (o.count ?? 1));
  const next = mission.objectives.find((o) => (events[`${o.type}:${o.target}`] ?? 0) < (o.count ?? 1));
  const percent = (done.length / mission.objectives.length) * 100;

  return (
    <div className="hud-frame px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow"><Target size={10} className="mr-1 inline" /> {activeId === mission.id ? 'FAOL MISSIYA' : 'KEYINGI MISSIYA'}</p>
        <span className="font-mono text-[9px] text-solar">+{mission.xp} XP</span>
      </div>
      <p className="mt-1 truncate font-display text-[12px] text-white">{mission.title}</p>
      {!compact && next && (
        <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
          {next.label}{next.count && next.count > 1 ? ` · ${events[`${next.type}:${next.target}`] ?? 0}/${next.count}` : ''}
        </p>
      )}
      <div className="mt-2"><ProgressBar value={percent} height={3} color="#b98cff" /></div>
    </div>
  );
}
