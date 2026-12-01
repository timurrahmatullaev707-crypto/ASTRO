import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Atom, Gauge, Landmark, Microscope, Rocket, Trophy, X, type LucideIcon } from 'lucide-react';
import { KeyCap } from '@/components/ui/Indicators';
import { useAppStore } from '@/store/useAppStore';

interface TutorialStep {
  icon: LucideIcon;
  title: string;
  text: string;
  keys?: { caps: string[]; label: string }[];
}

const STEPS: TutorialStep[] = [
  {
    icon: Rocket,
    title: 'Hangarda tayyorlaning',
    text: 'Kema angarida korpus tanlang, korpus va dvigatel rangini sozlang, so‘ngra parvozni boshlang.',
  },
  {
    icon: Gauge,
    title: 'Parvozni boshqaring',
    text: 'W oldinga, S orqaga, A/D burilish, SPACE tortishni kuchaytiradi. M xaritani ochadi, ESC pauza qiladi.',
    keys: [
      { caps: ['W'], label: 'oldinga' },
      { caps: ['S'], label: 'orqaga' },
      { caps: ['A', 'D'], label: 'burilish' },
      { caps: ['SPACE'], label: 'tortish' },
      { caps: ['M'], label: 'xarita' },
      { caps: ['ESC'], label: 'pauza' },
    ],
  },
  {
    icon: Landmark,
    title: 'Yaqinlashish va qo‘nish',
    text: 'Jismga yaqinlashganda HUD qo‘nish yoki orbital kuzatuv tugmasini ko‘rsatadi. Qattiq sirtli jismlarga qo‘ning, qolganlarini orbitadan kuzating.',
  },
  {
    icon: Microscope,
    title: 'Sirtda tadqiqot qiling',
    text: 'Sirt bo‘ylab harakatlaning, yaqin nuqtaga yetganda o‘zaro ta’sir qiling. Rover va kamera rejimlari ham mavjud.',
    keys: [
      { caps: ['W', 'A', 'S', 'D'], label: 'harakat' },
      { caps: ['SPACE'], label: 'sakrash' },
      { caps: ['E'], label: 'o‘zaro ta’sir' },
      { caps: ['R'], label: 'rover' },
      { caps: ['V'], label: 'kamera' },
      { caps: ['M'], label: 'xarita' },
    ],
  },
  {
    icon: Atom,
    title: 'Tadqiqot va missiyalar',
    text: 'Namuna va nuqtalar Tadqiqotlar jurnaliga qayd etiladi. Missiyalar sahifasida maqsadlar va ularning XP mukofotlarini kuzating.',
  },
  {
    icon: Trophy,
    title: 'XP va kengaytirish',
    text: 'Tajribani hangarda kema modernizatsiyasiga va Modullar sahifasidagi baza qurilishiga sarflang. Shartlar bajarilganda yutuqlar ham XP qo‘shadi.',
  },
];

export function Tutorial() {
  const seen = useAppStore((s) => s.tutorialSeen);
  const setSeen = useAppStore((s) => s.setTutorialSeen);
  const [step, setStep] = useState(0);
  const open = !seen;
  const current = STEPS[step];
  const Icon = current.icon;

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] grid place-items-center bg-[#02050b]/85 px-4 backdrop-blur-md">
          <motion.div
            initial={{ y: 24, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 16, opacity: 0 }}
            className="glass-strong scanlines relative w-full max-w-md overflow-hidden p-7"
          >
            <button onClick={() => setSeen()} className="absolute right-4 top-4 text-slate-500 transition hover:text-white" aria-label="Yopish"><X size={17} /></button>
            <p className="eyebrow mb-6">BIRINCHI QADAMLAR · {step + 1}/{STEPS.length}</p>
            <div className="mb-5 grid h-14 w-14 place-items-center rounded-xl border border-cyan-300/30 bg-cyan-400/[0.08] text-cyan-200 shadow-glow-sm">
              <Icon size={26} strokeWidth={1.5} />
            </div>
            <h2 className="font-display text-xl font-semibold text-white">{current.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">{current.text}</p>
            {current.keys && (
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 font-mono text-[10px] text-slate-400">
                {current.keys.map((combo) => (
                  <span key={combo.label}>
                    {combo.caps.map((cap) => <KeyCap key={cap}>{cap}</KeyCap>)} {combo.label}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-7 flex items-center justify-between gap-3">
              <button onClick={() => setSeen()} className="text-[11px] text-slate-500 transition hover:text-slate-200">O‘tkazib yuborish</button>
              <button
                onClick={() => (step === STEPS.length - 1 ? setSeen() : setStep(step + 1))}
                className="btn btn-primary"
              >
                {step === STEPS.length - 1 ? 'Boshlash' : 'Keyingisi'} <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
