import { useNavigate } from 'react-router-dom';
import { AudioLines, BookOpen, Cpu, Gauge, Monitor, Orbit, RotateCcw, ShieldCheck, SlidersHorizontal, TriangleAlert, Volume2, VolumeX } from 'lucide-react';
import { GlassPanel, SectionTitle } from '@/components/ui/GlassPanel';
import { StatusDot } from '@/components/ui/Indicators';
import { hasWebGL } from '@/utils/webgl';
import { audio } from '@/systems/audio/audioManager';
import { useAppStore } from '@/store/useAppStore';
import type { Quality } from '@/types';

const QUALITIES: { id: Quality; name: string; desc: string }[] = [
  { id: 'LOW', name: 'Past', desc: 'Kam resursli kompyuterlar · 0.7–1× piksel, kam zarralar' },
  { id: 'MEDIUM', name: 'O‘rta', desc: 'Muvozanatli sifat va unumdorlik · tavsiya etiladi' },
  { id: 'HIGH', name: 'Yuqori', desc: 'Maksimal detallar, bloom effekti va 2× piksel' },
  { id: 'ULTRA', name: 'Ultra', desc: '4K soyalar, 16× anisotropiya va 3× piksel · 16 GB RAM tavsiya etiladi' },
];

export default function Settings() {
  const navigate = useNavigate();
  const demoMode = useAppStore((s) => s.demoMode);
  const setDemoMode = useAppStore((s) => s.setDemoMode);
  const quality = useAppStore((s) => s.quality);
  const setQuality = useAppStore((s) => s.setQuality);
  const audioEnabled = useAppStore((s) => s.audioEnabled);
  const setAudio = useAppStore((s) => s.setAudio);
  const volume = useAppStore((s) => s.volume);
  const timeScale = useAppStore((s) => s.timeScale);
  const setTimeScale = useAppStore((s) => s.setTimeScale);
  const setTutorialSeen = useAppStore((s) => s.setTutorialSeen);
  const resetProgress = useAppStore((s) => s.resetProgress);
  const webgl = hasWebGL();

  const toggleAudio = () => {
    const next = !audioEnabled;
    audio.unlock();
    audio.setEnabled(next);
    setAudio(next);
  };

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <SectionTitle eyebrow="TIZIM SOZLAMALARI" title="Sozlamalar" subtitle="Grafika, audio va simulyatsiya parametrlarini boshqaring." />
      <div className="grid gap-4 xl:grid-cols-2">
        <GlassPanel eyebrow="KO‘RINISH" title="Demo rejimi" actions={<Orbit size={16} className="text-cyan-300/70" />}>
          <p className="text-[12px] leading-relaxed text-slate-400">
            Yoqilganda faqat 3 qadam ko‘rinadi: jismni tanla → qo‘n → namuna ol. Kema, missiyalar va baza bo‘limlari yashirinadi.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => setDemoMode(true)} className={`btn ${demoMode ? 'btn-primary' : 'btn-ghost'} justify-center`}>Oddiy demo</button>
            <button onClick={() => setDemoMode(false)} className={`btn ${!demoMode ? 'btn-primary' : 'btn-ghost'} justify-center`}>Kengaytirilgan</button>
          </div>
          <p className="mt-3 font-mono text-[9px] text-slate-600">Hozirgi rejim: {demoMode ? 'DEMO' : 'TO‘LIQ'}</p>
        </GlassPanel>

        <GlassPanel eyebrow="GRAFIKA" title="Sifat rejimi" actions={<Monitor size={16} className="text-cyan-300/70" />}>
          <div className="space-y-2">
            {QUALITIES.map((item) => (
              <button key={item.id} onClick={() => setQuality(item.id)} className={`flex w-full items-start gap-3 rounded-lg border px-3 py-3 text-left transition ${quality === item.id ? 'border-cyan-300/50 bg-cyan-400/[0.09]' : 'border-white/[0.06] hover:border-white/20'}`}>
                <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${quality === item.id ? 'border-cyan-300' : 'border-white/25'}`}>{quality === item.id && <span className="h-2 w-2 rounded-full bg-cyan-300" />}</span>
                <span>
                  <span className="block font-display text-[12px] text-slate-100">{item.name} <span className="font-mono text-[9px] text-slate-600">{item.id}</span></span>
                  <span className="mt-0.5 block text-[10px] text-slate-500">{item.desc}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-2 text-[10px] text-slate-500"><Gauge size={12} className="text-cyan-300" /> Moslashuvchan piksel zichligi va LOD avtomatik qo‘llanadi.</p>
        </GlassPanel>

        <div className="space-y-4">
          <GlassPanel eyebrow="AUDIO" title="Ovoz tizimi" actions={<AudioLines size={16} className="text-cyan-300/70" />}>
            <button onClick={toggleAudio} className={`flex w-full items-center justify-between rounded-lg border px-3 py-3 transition ${audioEnabled ? 'border-cyan-300/40 bg-cyan-400/[0.07]' : 'border-white/[0.07]'}`}>
              <span className="flex items-center gap-2 text-[12px] text-slate-200">{audioEnabled ? <Volume2 size={15} className="text-cyan-300" /> : <VolumeX size={15} />} Ovoz {audioEnabled ? 'yoqilgan' : 'o‘chirilgan'}</span>
              <StatusDot active={audioEnabled} color="#4de3ff" />
            </button>
            <div className="mt-4">
              <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500"><span>Ovoz balandligi</span><span>{Math.round(volume * 100)}%</span></div>
              <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => { const value = Number(e.target.value); setAudio(audioEnabled, value); audio.setVolume(value); }} className="w-full" />
            </div>
            <p className="mt-4 text-[10px] leading-relaxed text-slate-600">Ovozlar brauzer tomonidan sintez qilinadi. Hech qanday audio fayl yuklanmaydi va ovoz avtomatik ijro etilmaydi.</p>
          </GlassPanel>

          <GlassPanel eyebrow="SIMULYATSIYA" title="Vaqt masshtabi" actions={<SlidersHorizontal size={16} className="text-cyan-300/70" />}>
            <div className="flex flex-wrap gap-2">
              {[0, 0.5, 1, 3, 10].map((value) => (
                <button key={value} onClick={() => setTimeScale(value)} className={`chip ${timeScale === value ? 'chip-active' : ''}`}>{value === 0 ? 'To‘xtatilgan' : `${value}×`}</button>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-slate-600">Orbita harakati vizual maqsadlarda tezlashtirilgan. Haqiqiy astronomik davrlar sayyora ma’lumotlarida keltirilgan.</p>
          </GlassPanel>
        </div>

        <GlassPanel eyebrow="TIZIM MA’LUMOTI" title="Texnik holat" actions={<Cpu size={16} className="text-cyan-300/70" />}>
          <div className="space-y-2">
            {[
              ['WebGL qo‘llab-quvvatlash', webgl ? 'HA' : 'YO‘Q'],
              ['3D dvijok', 'Three.js / WebGL'],
              ['Rendering', '@react-three/fiber'],
              ['Ma’lumotlar', 'Mahalliy state · saqlash'],
              ['Til', 'O‘zbekcha'],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-2 text-[11px]">
                <span className="text-slate-500">{label}</span><span className="font-mono text-slate-200">{value}</span>
              </div>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel eyebrow="MA’LUMOTLAR" title="Qayta boshlash" accent="solar" actions={<TriangleAlert size={16} className="text-orange-300/70" />}>
          <p className="text-[12px] leading-relaxed text-slate-400">Kashfiyotlar, namunalar, missiyalar va tajriba qayta boshlanadi. Kema sozlamalari saqlanib qoladi.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => { setTutorialSeen(false); navigate('/'); }} className="btn btn-ghost"><BookOpen size={14} /> Darslikni qayta ko‘rsatish</button>
            <button onClick={resetProgress} className="btn btn-solar"><RotateCcw size={14} /> Tadqiqotlarni tiklash</button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-[10px] text-slate-600"><ShieldCheck size={12} /> Ma’lumotlar faqat ushbu brauzerda saqlanadi.</p>
        </GlassPanel>
      </div>
    </div>
  );
}
