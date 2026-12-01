import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { ArrowRight } from 'lucide-react';
import { audio } from '@/systems/audio/audioManager';
import { useAppStore } from '@/store/useAppStore';
import { hasWebGL } from '@/utils/webgl';

const CRITICAL_ASSETS = [
  '/textures/planets/earth_day_4096.jpg',
  '/textures/planets/earth_night_4096.jpg',
  '/textures/planets/earth_clouds_1024.png',
  '/textures/planets/ss_mars.jpg',
  '/textures/planets/ss_moon.jpg',
  '/textures/planets/ss_jupiter.jpg',
  '/textures/planets/ss_saturn.jpg',
  '/textures/planets/sunmap.jpg',
];

const assetNames = ['Yer sirt xaritasi', 'Yer tungi chiroqlari', 'Bulut qatlami', 'Mars sirti', 'Oy sirti', 'Yupiter atmosferasi', 'Saturn halqalari', 'Quyosh'];

export function BootScreen() {
  const booted = useAppStore((s) => s.booted);
  const setBooted = useAppStore((s) => s.setBooted);
  const audioEnabled = useAppStore((s) => s.audioEnabled);
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (booted) return;
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    let count = 0;
    CRITICAL_ASSETS.forEach((url) => {
      loader.load(url, () => {
        if (cancelled) return;
        count += 1;
        setLoaded(count);
      }, undefined, () => {
        if (cancelled) return;
        count += 1;
        setLoaded(count);
      });
    });
    return () => { cancelled = true; };
  }, [booted]);

  useEffect(() => {
    if (loaded === CRITICAL_ASSETS.length) setReady(true);
  }, [loaded]);

  const stars = useMemo(() => Array.from({ length: 90 }, (_, i) => ({
    id: i,
    left: `${(i * 37.7) % 100}%`,
    top: `${(i * 61.3) % 100}%`,
    size: i % 9 === 0 ? 2 : 1,
    delay: `${(i % 12) * 0.4}s`,
  })), []);

  if (booted) return null;

  const progress = Math.round((loaded / CRITICAL_ASSETS.length) * 100);
  const current = assetNames[Math.min(loaded, assetNames.length - 1)];
  const webgl = hasWebGL();

  const enter = () => {
    audio.unlock();
    audio.setEnabled(audioEnabled);
    setBooted();
  };

  return (
    <motion.div
      initial={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(10px)' }} transition={{ duration: 0.7 }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#02050b]"
    >
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(19,64,94,.3), transparent 60%)' }} />
      {stars.map((star) => (
        <span key={star.id} className="absolute rounded-full bg-white animate-blink" style={{
          left: star.left, top: star.top, width: star.size, height: star.size,
          opacity: 0.25 + (star.id % 5) * 0.12, animationDelay: star.delay,
        }} />
      ))}

      <div className="relative z-10 w-full max-w-lg px-6 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1 }} className="mb-8 inline-flex h-20 w-20 items-center justify-center rounded-2xl border border-cyan-300/40 bg-cyan-400/[0.06] shadow-glow">
          <span className="font-display text-4xl font-bold tracking-tighter text-cyan-100">A</span>
        </motion.div>
        <h1 className="font-display text-6xl font-bold tracking-[0.28em] text-white md:text-7xl">ASTROX</h1>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.42em] text-cyan-300/70">Explore Beyond the Universe</p>
        <div className="glow-line mx-auto mt-8 w-64" />

        <div className="mt-10 text-left">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-slate-500">
            <span>{ready ? 'Resurslar tayyor' : `Yuklanmoqda: ${current}`}</span>
            <span className="text-cyan-200">{progress}%</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <motion.div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-200 shadow-glow-sm" animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
          </div>
          <div className="mt-3 flex justify-between font-mono text-[9px] uppercase tracking-wider text-slate-600">
            <span>{loaded}/{CRITICAL_ASSETS.length} resurs</span>
            <span>{webgl ? 'WEBGL · TAYYOR' : 'WEBGL · MAVJUD EMAS'}</span>
          </div>
        </div>

        <button onClick={enter} disabled={!ready} className="btn btn-primary mt-9 w-full py-3 disabled:opacity-25">
          Koinotga kirish <ArrowRight size={16} />
        </button>
        <p className="mt-4 text-[10px] leading-relaxed text-slate-600">
          Bu ilmiy ta’limiy simulyatsiya. Ba’zi sirt va orbita tasvirlari vizual approximatsiyadir.
        </p>
      </div>
    </motion.div>
  );
}
