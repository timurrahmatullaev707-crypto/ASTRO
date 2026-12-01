import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Crosshair, Orbit, Rocket, Sparkles } from 'lucide-react';
import { DemoHeroCanvas } from '@/scenes/DemoScene/DemoHeroCanvas';
import { BODY_MAP, DEMO_PLANETS, isDemoPlanet } from '@/data/planets';
import { audio } from '@/systems/audio/audioManager';
import { useAppStore } from '@/store/useAppStore';
import { formatNumber } from '@/utils/math';

const STEPS = [
  { title: 'Jismni tanla', hint: '3D xaritada bosing', path: '/koinot' },
  { title: 'Qo‘nish', hint: 'Sirt yoki atmosfera', path: '/parvoz' },
  { title: 'Namuna ol', hint: 'Natija jurnalda', path: '/tadqiqotlar' },
];

export function DemoHero() {
  const navigate = useNavigate();
  const rawSelected = useAppStore((s) => s.selectedPlanet);
  const selected = isDemoPlanet(rawSelected) ? rawSelected : 'mars';
  const setSelected = useAppStore((s) => s.setSelectedPlanet);
  const startFlight = useAppStore((s) => s.startFlight);
  const events = useAppStore((s) => s.events);
  const samples = useAppStore((s) => s.samples);
  const discovered = useAppStore((s) => s.discovered);
  const [introDone, setIntroDone] = useState(false);

  const body = BODY_MAP[selected];
  const landed = Object.keys(events).some((key) => key.startsWith('event:land:'));
  const done = [discovered.length > 1, landed, samples.length > 0];
  const doneCount = done.filter(Boolean).length;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setIntroDone(true), reduced ? 0 : 1300);
    return () => window.clearTimeout(timer);
  }, []);

  const go = (path: string) => {
    audio.unlock();
    audio.playUi();
    navigate(path);
  };

  const choose = (id: typeof selected) => {
    audio.unlock();
    audio.playUi();
    setSelected(id);
  };

  const reveal = introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 };

  return (
    <section className="relative h-[calc(100vh-3.5rem)] min-h-[700px] overflow-hidden bg-void">
      <div className="absolute inset-0">
        <DemoHeroCanvas selected={selected} onSelect={choose} revealed={introDone} />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_76%_44%,transparent_0%,rgba(3,6,13,.35)_48%,rgba(3,6,13,.9)_100%)]" />
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-[0.12]" />
      <div className="pointer-events-none absolute -left-40 -top-40 h-[540px] w-[540px] rounded-full bg-cyan-500/10 blur-[130px] animate-wow-glow" />
      <div className="pointer-events-none absolute -bottom-52 right-0 h-[480px] w-[480px] rounded-full bg-orange-400/10 blur-[140px] animate-wow-glow" />
      <div className="pointer-events-none absolute inset-0 vignette" />

      <AnimatePresence>
        {!introDone && (
          <motion.div
            key="intro"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0 z-50 grid place-items-center overflow-hidden bg-void"
          >
            <motion.div
              aria-hidden
              initial={{ scale: 1.8, rotate: 0, opacity: 0.1 }}
              animate={{ scale: 0.45, rotate: 22, opacity: 0.55 }}
              transition={{ duration: 1.5, ease: 'easeIn' }}
              className="pointer-events-none absolute inset-[-40%]"
              style={{
                background: 'repeating-conic-gradient(from 0deg at 50% 48%, transparent 0deg 7deg, rgba(77,227,255,.22) 7deg 7.3deg, transparent 7.3deg 14deg)',
                WebkitMaskImage: 'radial-gradient(circle at 50% 48%, transparent 10%, #000 72%)',
                maskImage: 'radial-gradient(circle at 50% 48%, transparent 10%, #000 72%)',
              }}
            />
            <div className="relative text-center">
              <motion.p
                initial={{ opacity: 0, letterSpacing: '0.7em', filter: 'blur(12px)' }}
                animate={{ opacity: 1, letterSpacing: '0.28em', filter: 'blur(0px)' }}
                transition={{ duration: 1.6, ease: 'easeOut' }}
                className="wow-gradient font-display text-[52px] font-semibold md:text-[86px]"
              >
                ASTROX
              </motion.p>
              <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.5em] text-cyan-200/70 md:text-[11px]">
                3D KASHFIYOT · KAMERA YO‘NALTIRILMOQDA
              </p>
              <div className="mx-auto mt-7 h-px w-56 bg-white/10 md:w-80">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.2, ease: 'easeInOut' }}
                  className="h-full bg-cyan-300 shadow-glow"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        key={selected}
        initial={{ opacity: 0.7 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.8 }}
        className="pointer-events-none absolute inset-0 z-30 bg-cyan-100/[0.08]"
      />

      <div className="pointer-events-none absolute right-[2%] top-[13%] z-10 hidden h-[68%] w-[40%] md:block">
        <div className="target-bracket absolute inset-0" />
        <div className="absolute inset-x-[10%] inset-y-0 overflow-hidden">
          <span className="hero-scanline absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-200/80 to-transparent" />
        </div>
        <p className="absolute -top-1 left-2 font-mono text-[9px] uppercase tracking-[0.24em] text-cyan-200/80">◆ SKANER FAOL</p>
        <p className="absolute -bottom-1 right-2 font-mono text-[9px] uppercase tracking-[0.24em] text-orange-200/70">{body.latin} · LOCK</p>
        <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-200 shadow-glow" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
        transition={{ duration: 0.6 }}
        className="pointer-events-none absolute left-5 top-5 z-20 flex flex-wrap items-center gap-2 md:left-10 md:top-8"
      >
        <span className="glass-strong flex items-center gap-2 px-3 py-2">
          <span className="pulse-ring relative h-2 w-2 rounded-full bg-emerald-300" />
          <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-100">ASTROX · LIVE 3D</span>
        </span>
        <span className="chip chip-active"><Sparkles size={11} /> NASA / USGS / ESA</span>
      </motion.div>

      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex w-full max-w-3xl flex-col justify-center px-5 pb-32 pt-24 md:px-12 md:pb-28 lg:px-16">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={reveal} transition={{ duration: 0.9, ease: 'easeOut' }}>
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-14 bg-cyan-300/70" />
            <span className="eyebrow">TA’LIMIY 3D KASHFIYOT</span>
          </div>
          <h1 className="font-display text-[46px] font-semibold leading-[0.94] tracking-[-0.05em] text-white md:text-[76px] lg:text-[100px]">
            Rasmda emas,
            <br />
            <span className="wow-gradient">3D da his et.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[12px] leading-relaxed text-slate-300 md:text-[15px]">
            <b className="text-white">Muammo:</b> 2D jadvalda masofa va sirt tushunarsiz.
            <span className="mx-2 text-cyan-300">→</span>
            <b className="text-white">Yechim:</b> tanla, qo‘n, namuna ol — ko‘z oldingda.
          </p>
          <div className="pointer-events-auto mt-7 flex flex-wrap gap-3">
            <button onClick={() => go('/koinot')} className="btn btn-primary wow-shine !px-6 !py-3.5 !text-[12px] md:!text-[13px]">
              <Orbit size={17} /> Kashf qilishni boshlash <ArrowRight size={15} />
            </button>
            <button onClick={() => { choose('mars'); go('/koinot'); }} className="btn btn-ghost !px-5 !py-3.5 !text-[12px] md:!text-[13px]">
              <Rocket size={16} /> Marsga yo‘nalish
            </button>
          </div>
          <div className="pointer-events-auto mt-7 max-w-xl">
            <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">8 SAYYORA · BARCHASIGA QO‘NISH BOR</p>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_PLANETS.map((planet) => (
                <button
                  key={planet.id}
                  onClick={() => choose(planet.id)}
                  className={`flex items-center gap-1.5 rounded-full border px-2 py-1 transition hover:-translate-y-0.5 ${
                    planet.id === selected ? 'border-cyan-300/60 bg-cyan-400/10 text-white' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-cyan-300/30 hover:text-white'
                  }`}
                >
                  <span className="h-3 w-3 rounded-full border border-white/20" style={{ background: `radial-gradient(circle at 32% 28%, ${planet.accent}, ${planet.color} 65%, #07101b)` }} />
                  <span className="font-display text-[10px]">{planet.name}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <motion.aside
        key={`card-${selected}`}
        initial={{ opacity: 0, x: 26, y: 14 }}
        animate={introDone ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: 26, y: 14 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="pointer-events-auto absolute right-5 top-24 z-20 hidden w-[290px] md:block lg:right-10 lg:top-28 lg:w-[320px]"
      >
        <div className="glass-strong wow-frame overflow-hidden animate-wow-float">
          <div className="relative h-28 overflow-hidden border-b border-white/10 bg-[#050b15]">
            <div className="absolute inset-0 grid-bg opacity-30" />
            <div className="planet-orb absolute left-6 top-1/2 h-16 w-16 -translate-y-1/2" style={{ backgroundImage: `url(${body.texture})` }} />
            <div className="absolute right-4 top-4 text-right">
              <p className="eyebrow">TANLANGAN SAYYORA</p>
              <p className="mt-1 font-display text-xl text-white">{body.name}</p>
              <p className="font-mono text-[9px] uppercase tracking-widest text-slate-500">{body.latin}</p>
            </div>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <p className="font-mono text-[8px] uppercase text-slate-600">Diametr</p>
                <p className="font-display text-[12px] text-cyan-100">{formatNumber(body.diameterKm)}</p>
              </div>
              <div>
                <p className="font-mono text-[8px] uppercase text-slate-600">Masofa</p>
                <p className="font-display text-[12px] text-cyan-100">{body.distanceAu} AU</p>
              </div>
              <div>
                <p className="font-mono text-[8px] uppercase text-slate-600">Tortish</p>
                <p className="font-display text-[12px] text-cyan-100">{body.gravity}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-400/[0.06] px-3 py-2">
              <Crosshair size={13} className="shrink-0 text-cyan-200" />
              <span className="text-[10px] leading-relaxed text-cyan-100/85">
                {body.walkable ? 'Qattiq sirt bor — namuna olish mumkin' : 'Qattiq sirt yo‘q — zond atmosferaga tushadi'}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[10px] text-emerald-200/80">
              <Check size={12} /> 8 sayyoraning hammasiga qo‘nish mumkin
            </div>
          </div>
        </div>
      </motion.aside>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.7, delay: 0.15 }}
        className="pointer-events-none absolute bottom-5 left-4 right-4 z-20 md:bottom-8 md:left-10 md:right-10"
      >
        <div className="glass-strong wow-frame flex flex-col gap-3 p-3 md:flex-row md:items-center md:justify-between md:p-4">
          <div className="flex items-center gap-3">
            <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-cyan-300/40 bg-cyan-400/10">
              <span className="font-display text-sm text-cyan-100">{doneCount}/3</span>
            </div>
            <div>
              <p className="eyebrow">DEMO YO‘LI</p>
              <p className="font-display text-[12px] text-white md:text-[14px]">Tanla → Qo‘n → Namuna → Natija</p>
            </div>
          </div>
          <div className="flex flex-1 flex-wrap gap-2 md:justify-end">
            {STEPS.map((step, index) => (
              <button
                key={step.title}
                onClick={() => { if (index === 1) startFlight(selected); go(step.path); }}
                className={`pointer-events-auto flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition hover:-translate-y-0.5 ${
                  done[index] ? 'border-emerald-300/35 bg-emerald-400/[0.07]' : 'border-white/10 bg-white/[0.03] hover:border-cyan-300/40'
                }`}
              >
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-[10px] ${done[index] ? 'bg-emerald-400/20 text-emerald-200' : 'bg-cyan-400/15 text-cyan-200'}`}>
                  {done[index] ? <Check size={12} /> : index + 1}
                </span>
                <span>
                  <span className="block font-display text-[11px] text-white">{step.title}</span>
                  <span className="block font-mono text-[8px] uppercase tracking-wider text-slate-500">{step.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-right font-mono text-[9px] uppercase tracking-widest text-slate-600">
          NASA/USGS/ESA ma’lumotlari · vizual simulyatsiya
        </p>
      </motion.div>
    </section>
  );
}
