import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Info, Lock, Palette, Plus, RotateCw, Rocket, Scan, Settings2, Sparkles, Wrench } from 'lucide-react';
import { GlassPanel, SectionTitle } from '@/components/ui/GlassPanel';
import { ProgressBar, Stat } from '@/components/ui/Indicators';
import { GLOW_COLORS, HULL_COLORS, SHIPS, SHIP_MAP, SHIP_UPGRADES, effectiveShipStats } from '@/data/ships';
import { HangarScene, type CameraAngle } from '@/scenes/HangarScene/HangarScene';
import { audio } from '@/systems/audio/audioManager';
import { useAppStore } from '@/store/useAppStore';

const ANGLES: { id: CameraAngle; label: string }[] = [
  { id: 'front', label: 'Old' }, { id: 'side', label: 'Yon' }, { id: 'top', label: 'Ust' }, { id: 'rear', label: 'Orqa' },
];

export default function Hangar() {
  const navigate = useNavigate();
  const shipId = useAppStore((s) => s.shipId);
  const hullColor = useAppStore((s) => s.hullColor);
  const glowColor = useAppStore((s) => s.glowColor);
  const shipName = useAppStore((s) => s.shipName);
  const selectShip = useAppStore((s) => s.selectShip);
  const setHullColor = useAppStore((s) => s.setHullColor);
  const setGlowColor = useAppStore((s) => s.setGlowColor);
  const setShipName = useAppStore((s) => s.setShipName);
  const startFlight = useAppStore((s) => s.startFlight);
  const xp = useAppStore((s) => s.xp);
  const unlockedShips = useAppStore((s) => s.unlockedShips);
  const unlockShip = useAppStore((s) => s.unlockShip);
  const shipUpgrades = useAppStore((s) => s.shipUpgrades);
  const buyUpgrade = useAppStore((s) => s.buyUpgrade);
  const [angle, setAngle] = useState<CameraAngle>('front');
  const [autoRotate, setAutoRotate] = useState(false);
  const ship = SHIP_MAP[shipId] ?? SHIPS[0];
  const installedUpgrades = shipUpgrades[ship.id] ?? [];
  const effective = effectiveShipStats(ship.id, installedUpgrades);
  const isShipUnlocked = unlockedShips.includes(ship.id);

  const launch = () => {
    audio.unlock();
    audio.playLaunch();
    startFlight(null);
    navigate('/parvoz');
  };

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <SectionTitle eyebrow="KEMA ANGARI · 07" title="Kemani tayyorlash" subtitle="Korpusni tanlang, rang va dvigatel nurini sozlang, keyin parvozni boshlang." />
      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="relative h-[540px] overflow-hidden rounded-xl border border-cyan-400/15 bg-[#050a12] md:h-[640px]">
          <HangarScene shipId={shipId} hullColor={hullColor} glowColor={glowColor} angle={angle} autoRotate={autoRotate} />
          <div className="pointer-events-none absolute inset-0 vignette" />
          <div className="pointer-events-none absolute left-4 top-4">
            <p className="eyebrow">ANGAR · KEMA {ship.className}</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-white">{shipName}</h2>
            <p className="mt-1 text-[11px] text-slate-400">{ship.role}</p>
          </div>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 flex-wrap justify-center gap-2">
            {ANGLES.map((item) => (
              <button key={item.id} onClick={() => setAngle(item.id)} className={`btn !px-3 !py-2 ${angle === item.id ? '!text-cyan-100 !border-cyan-300/60' : 'btn-ghost'}`}>
                <Scan size={13} /> {item.label}
              </button>
            ))}
            <button onClick={() => setAutoRotate((v) => !v)} className={`btn !px-3 !py-2 ${autoRotate ? '!text-cyan-100' : 'btn-ghost'}`} title="Avtomatik aylanish"><RotateCw size={13} /></button>
          </div>
          <div className="pointer-events-none absolute right-4 top-4 text-right font-mono text-[9px] uppercase leading-relaxed tracking-widest text-slate-600">
            <div>HANGAR BAY 07</div>
            <div className="text-cyan-300/60">DVR MLT · ACTIVE</div>
            <div>DOORS · AUTO</div>
          </div>
        </div>

        <div className="space-y-4">
          <GlassPanel eyebrow="KEMA TANLASH" title="Korpus turlari">
            <div className="space-y-1.5">
              {SHIPS.map((item) => {
                const unlocked = unlockedShips.includes(item.id);
                const unlockCost = item.unlockXp ?? 0;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (unlocked) selectShip(item.id);
                      else unlockShip(item.id);
                      audio.playUi();
                    }}
                    title={unlocked ? undefined : `${unlockCost} XP bilan ochish`}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition ${shipId === item.id ? 'border-cyan-300/50 bg-cyan-400/[0.1]' : unlocked ? 'border-white/[0.06] hover:border-white/20 hover:bg-white/[0.03]' : 'border-amber-300/15 hover:border-amber-300/40 hover:bg-amber-400/[0.04]'}`}
                  >
                    <span className="min-w-0">
                      <span className="block font-display text-[12px] font-semibold text-slate-100">{item.name} <span className="font-mono text-[9px] text-slate-600">{item.className}</span> {!unlocked && <Lock size={10} className="inline text-amber-300/70" />}</span>
                      <span className="block text-[10px] text-slate-500">{item.role}</span>
                    </span>
                    <span className="shrink-0 text-right font-mono text-[9px]">
                      {unlocked ? (
                        <span className={shipId === item.id ? 'text-cyan-300' : 'text-slate-500'}>{shipId === item.id ? 'TANLANGAN' : 'OCHILGAN'}</span>
                      ) : (
                        <span className="text-amber-300/80">QULFLANGAN · {unlockCost} XP</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </GlassPanel>

          <GlassPanel eyebrow="SOZLASH" title="Texnik ko‘rsatkichlar" actions={<Settings2 size={15} className="text-cyan-300/70" />}>
            <p className="mb-3 font-mono text-[9px] uppercase tracking-wider text-slate-500">Asosiy → joriy (modernizatsiya hisobga olingan, maks. 120)</p>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Tezlik" value={`${ship.speed} → ${effective.speed}`} unit="/120" accent={effective.speed !== ship.speed} />
              <Stat label="Chaqqonlik" value={`${ship.agility} → ${effective.agility}`} unit="/120" accent={effective.agility !== ship.agility} />
              <Stat label="Yoqilg‘i" value={`${ship.fuel} → ${effective.fuel}`} unit="/120" accent={effective.fuel !== ship.fuel} />
              <Stat label="Yuk sig‘imi" value={`${ship.cargo} → ${effective.cargo}`} unit="/120" accent={effective.cargo !== ship.cargo} />
            </div>
            <div className="mt-4 space-y-3">
              <ProgressBar value={effective.speed} label="Tezlik" />
              <ProgressBar value={effective.agility} label="Boshqaruv" color="#66f0d0" />
              <ProgressBar value={effective.fuel} label="Yoqilg‘i zaxirasi" color="#ffb765" />
            </div>
            <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-slate-400"><Info size={13} className="mt-0.5 shrink-0 text-cyan-300/70" />{ship.description}</p>
          </GlassPanel>

          <GlassPanel eyebrow="UPGRADES / MODERNIZATSIYA" title="Kema modernizatsiyasi" actions={<Wrench size={15} className="text-cyan-300/70" />}>
            <p className="mb-3 text-[10px] text-slate-500">Mavjud XP: <span className="font-mono text-cyan-200">{xp.toLocaleString('uz-UZ')}</span> · Yangilanishlar faqat tanlangan kemaga tegishli.</p>
            <div className="space-y-2">
              {SHIP_UPGRADES.map((upgrade) => {
                const isInstalled = installedUpgrades.includes(upgrade.id);
                return (
                  <div key={upgrade.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="font-display text-[12px] font-semibold text-slate-100">{upgrade.name}</p>
                      <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{upgrade.description} · <span className="font-mono text-amber-300/70">{upgrade.costXp} XP</span></p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { buyUpgrade(ship.id, upgrade.id); audio.playUi(); }}
                      disabled={isInstalled || !isShipUnlocked}
                      className={`btn btn-ghost shrink-0 !px-2.5 !py-1.5 !text-[10px] ${isInstalled ? '!opacity-70' : ''}`}
                      title={isInstalled ? 'O‘rnatilgan' : !isShipUnlocked ? 'Avval kemani oching' : `${upgrade.costXp} XP bilan o‘rnatish`}
                    >
                      {isInstalled ? <><Check size={12} /> O‘RNATILGAN</> : <><Plus size={12} /> {upgrade.costXp} XP</>}
                    </button>
                  </div>
                );
              })}
            </div>
            {!isShipUnlocked && <p className="mt-3 flex items-center gap-1.5 text-[10px] text-amber-300/70"><Lock size={11} /> Avval kemaning qulfini oching.</p>}
          </GlassPanel>

          <GlassPanel eyebrow="SHXSIYLASHTIRISH" title="Rang va nom" actions={<Palette size={15} className="text-cyan-300/70" />}>
            <label className="font-mono text-[9px] uppercase tracking-wider text-slate-500">Kema nomi</label>
            <input value={shipName} onChange={(e) => setShipName(e.target.value)} maxLength={24} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 font-display text-sm text-slate-100 transition focus:border-cyan-300/50" />
            <p className="mt-5 font-mono text-[9px] uppercase tracking-wider text-slate-500">Korpus rangi</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {HULL_COLORS.map((color) => (
                <button key={color} onClick={() => setHullColor(color)} className={`h-7 w-7 rounded-full border-2 transition ${hullColor === color ? 'scale-110 border-cyan-200' : 'border-white/20 hover:border-white/60'}`} style={{ background: color }} title={color} />
              ))}
            </div>
            <p className="mt-4 font-mono text-[9px] uppercase tracking-wider text-slate-500">Dvigatel nuri</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {GLOW_COLORS.map((color) => (
                <button key={color} onClick={() => setGlowColor(color)} className={`h-7 w-7 rounded-full border-2 transition ${glowColor === color ? 'scale-110 border-white' : 'border-white/20 hover:border-white/60'}`} style={{ background: color, boxShadow: `0 0 12px ${color}80` }} title={color} />
              ))}
            </div>
            <button onClick={launch} className="btn btn-primary mt-6 w-full !py-3"><Rocket size={16} /> Parvozni boshlash</button>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-slate-600"><Sparkles size={11} /> 3D model · protseduraviy geometry</p>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
