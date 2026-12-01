import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Bot, Check, Compass, Gauge, Globe2, Hammer, Landmark, Lock, Map as MapIcon, Microscope, Orbit, Radar, Rocket, Settings, ShieldCheck, Trophy } from 'lucide-react';
import { GlassPanel, SectionTitle } from '@/components/ui/GlassPanel';
import { ProgressBar, StatusDot } from '@/components/ui/Indicators';
import { BASE_MODULES } from '@/data/baseModules';
import { MISSIONS } from '@/data/missions';
import { PLANETS, SURFACE_POINTS } from '@/data/planets';
import { isAiConfigured } from '@/services/astroGuideService';
import { useAppStore } from '@/store/useAppStore';

const MODULES = [
  { path: '/koinot', name: 'Koinot', desc: 'Interaktiv 3D Quyosh tizimi, orbitalar va sayyora tanlash.', icon: Orbit, group: 'Asosiy' },
  { path: '/sayyoralar', name: 'Sayyoralar', desc: 'Osmon jismlari katalogi va ilmiy ko‘rsatkichlar.', icon: Globe2, group: 'Asosiy' },
  { path: '/kema', name: 'Kema angari', desc: 'Korpus tanlash, rang sozlash va parvozga tayyorlash.', icon: Rocket, group: 'Parvoz' },
  { path: '/parvoz', name: 'Parvoz', desc: 'Fizikaga asoslangan boshqaruv, HUD va kamera rejimlari.', icon: Gauge, group: 'Parvoz' },
  { path: '/qonish', name: 'Qo‘nish', desc: 'Bosqichma-bosqich qo‘nish ketma-ketligi va orbital kuzatuv.', icon: Landmark, group: 'Parvoz' },
  { path: '/sirt', name: 'Sirt tadqiqoti', desc: 'Astronavt, rover, namunalar va sirt xaritasi.', icon: Microscope, group: 'Tadqiqot' },
  { path: '/xarita', name: 'Yulduz xaritasi', desc: 'Navigatsiya, yo‘nalish tanlash va masofa ma’lumotlari.', icon: MapIcon, group: 'Tadqiqot' },
  { path: '/missiyalar', name: 'Missiyalar', desc: 'Vazifalar, maqsadlar va XP mukofotlari.', icon: Trophy, group: 'Tadqiqot' },
  { path: '/tadqiqotlar', name: 'Tadqiqotlar', desc: 'Namunalar jurnali va kashfiyotlar statistikasi.', icon: Activity, group: 'Tadqiqot' },
  { path: '/astroguide', name: 'AstroGuide', desc: 'Uzbekcha astronomiya yordamchisi va bilim bazasi.', icon: Bot, group: 'Yordam' },
  { path: '/statistikalar', name: 'Statistikalar', desc: 'Faoliyat, kashfiyot va tizim analitikasi.', icon: Radar, group: 'Yordam' },
  { path: '/sozlamalar', name: 'Sozlamalar', desc: 'Grafika, ovoz, vaqt masshtabi va tizim ma’lumoti.', icon: Settings, group: 'Yordam' },
];

const TOTAL_SAMPLES = SURFACE_POINTS.filter((point) => Boolean(point.sampleId)).length;

export default function Modules() {
  const navigate = useNavigate();
  const discovered = useAppStore((s) => s.discovered);
  const completed = useAppStore((s) => s.completedMissions);
  const samples = useAppStore((s) => s.samples);
  const audioEnabled = useAppStore((s) => s.audioEnabled);
  const quality = useAppStore((s) => s.quality);
  const xp = useAppStore((s) => s.xp);
  const baseModules = useAppStore((s) => s.baseModules);
  const buildBaseModule = useAppStore((s) => s.buildBaseModule);

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <SectionTitle eyebrow="TIZIM XARITASI" title="Modullar" subtitle="ASTROX platformasining barcha bo‘limlari va ularning holati." />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <GlassPanel eyebrow="KASHFIYOT" title={`${discovered.length}/${PLANETS.length}`}><div className="mt-2"><ProgressBar value={(discovered.length / PLANETS.length) * 100} /></div></GlassPanel>
        <GlassPanel eyebrow="MISSIYALAR" title={`${completed.length}/${MISSIONS.length}`}><div className="mt-2"><ProgressBar value={(completed.length / MISSIONS.length) * 100} color="#5eead4" /></div></GlassPanel>
        <GlassPanel eyebrow="NAMUNALAR" title={`${samples.length} / ${TOTAL_SAMPLES}`}><div className="mt-2"><ProgressBar value={TOTAL_SAMPLES ? (samples.length / TOTAL_SAMPLES) * 100 : 0} color="#ffb765" /></div></GlassPanel>
        <GlassPanel eyebrow="TIZIM HOLATI" title="FAOL" actions={<ShieldCheck size={16} className="text-emerald-300/80" />}>
          <div className="mt-2 space-y-1.5 text-[10px] text-slate-500">
            <div className="flex items-center gap-2"><StatusDot active color="#4de3ff" /> Grafika: {quality}</div>
            <div className="flex items-center gap-2"><StatusDot active={audioEnabled} color="#4de3ff" /> Ovoz: {audioEnabled ? 'yoqilgan' : 'o‘chirilgan'}</div>
            <div className="flex items-center gap-2"><StatusDot active={isAiConfigured} color={isAiConfigured ? '#5eead4' : '#ffb765'} /> AI: {isAiConfigured ? 'server' : 'mahalliy'}</div>
          </div>
        </GlassPanel>
      </div>

      <GlassPanel
        eyebrow="BAZA QURILISHI"
        title="Baza modullari"
        className="mb-6"
        actions={
          <div className="text-right font-mono text-[10px] text-slate-500">
            <p>Balans: <span className="text-cyan-200">{xp} XP</span></p>
            <p>Qurilgan: <span className="text-slate-300">{baseModules.length}/{BASE_MODULES.length}</span></p>
          </div>
        }
      >
        <div className="space-y-2">
          {BASE_MODULES.map((module) => {
            const built = baseModules.includes(module.id);
            const affordable = xp >= module.costXp;
            return (
              <div key={module.id} className={`flex flex-wrap items-center gap-3 rounded-lg border px-3 py-2.5 transition ${built ? 'border-emerald-300/20 bg-emerald-400/[0.04]' : affordable ? 'border-white/[0.06] bg-white/[0.02]' : 'border-white/[0.06] bg-white/[0.01] opacity-60'}`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${built ? 'bg-emerald-400/10 text-emerald-200' : 'bg-cyan-400/10 text-cyan-200'}`}>
                  {built ? <Check size={15} /> : affordable ? <Hammer size={15} /> : <Lock size={15} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[12px] font-semibold text-slate-100">{module.name}</p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{module.description}</p>
                  <p className="mt-1 font-mono text-[9px] text-cyan-300/60">TA’SIR: {module.effect}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-amber-200/80">{module.costXp} XP</span>
                  {built ? (
                    <span className="chip !border-emerald-300/30 !text-emerald-200"><Check size={10} /> QURILGAN</span>
                  ) : (
                    <button
                      onClick={() => buildBaseModule(module.id)}
                      disabled={!affordable}
                      title={affordable ? `${module.name} ni qurish` : `${module.costXp} XP talab qilinadi`}
                      className={`btn !px-3 !py-1.5 !text-[10px] ${affordable ? 'btn-solar' : 'btn-ghost'}`}
                    >
                      {affordable ? <Hammer size={11} /> : <Lock size={11} />} {affordable ? 'Qurish' : 'Qulflangan'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-[10px] leading-relaxed text-slate-600">Modullar bir marta quriladi va XP balansidan xarid qilinadi.</p>
      </GlassPanel>

      {['Asosiy', 'Parvoz', 'Tadqiqot', 'Yordam'].map((group) => (
        <section key={group} className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">{group}</h2>
            <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {MODULES.filter((m) => m.group === group).map(({ path, name, desc, icon: Icon }, index) => (
              <motion.button
                key={path}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => navigate(path)}
                className="glass glass-hover group flex flex-col items-start gap-3 p-4 text-left"
              >
                <span className="grid h-10 w-10 place-items-center rounded-lg border border-cyan-300/25 bg-cyan-400/[0.06] text-cyan-200 transition group-hover:border-cyan-300/60 group-hover:bg-cyan-400/[0.12]">
                  <Icon size={18} />
                </span>
                <span>
                  <span className="block font-display text-[13px] font-semibold text-slate-100 group-hover:text-white">{name}</span>
                  <span className="mt-1 block text-[11px] leading-relaxed text-slate-500">{desc}</span>
                </span>
                <span className="mt-auto flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-cyan-300/60">
                  <Compass size={10} /> {path}
                </span>
              </motion.button>
            ))}
          </div>
        </section>
      ))}

      <div className="glass flex flex-wrap items-center gap-3 border-cyan-400/15 px-5 py-4">
        <Rocket size={18} className="text-cyan-300" />
        <p className="flex-1 text-[11px] leading-relaxed text-slate-400">
          Barcha modullar o‘zaro bog‘langan: kema tanlash → parvoz → qo‘nish → sirt tadqiqoti → missiya yakuni. Ma’lumotlar brauzeringizda saqlanadi.
        </p>
        <button onClick={() => navigate('/kema')} className="btn btn-primary !py-2"><Rocket size={13} /> Boshlash</button>
      </div>
    </div>
  );
}
