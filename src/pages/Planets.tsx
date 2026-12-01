import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, MoonStar, Orbit, Search, X } from 'lucide-react';
import { PlanetInfoPanel } from '@/components/panels/PlanetInfoPanel';
import { SectionTitle } from '@/components/ui/GlassPanel';
import { StatusDot } from '@/components/ui/Indicators';
import { PLANETS } from '@/data/planets';
import { useAppStore } from '@/store/useAppStore';
import type { PlanetData } from '@/types';

const FILTERS = [
  { id: 'all', label: 'Barchasi' },
  { id: 'rocky', label: 'Toshli sayyoralar' },
  { id: 'gas', label: 'Gaz gigantlari' },
  { id: 'ice', label: 'Muz gigantlari' },
  { id: 'moon', label: 'Yo‘ldoshlar' },
];

export default function Planets() {
  const navigate = useNavigate();
  const discovered = useAppStore((s) => s.discovered);
  const discover = useAppStore((s) => s.discover);
  const setSelected = useAppStore((s) => s.setSelectedPlanet);
  const startFlight = useAppStore((s) => s.startFlight);
  const beginLanding = useAppStore((s) => s.beginLanding);
  const addToast = useAppStore((s) => s.addToast);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<PlanetData | null>(null);

  const filtered = useMemo(() => PLANETS.filter((planet) =>
    (filter === 'all' || planet.kind === filter) &&
    (planet.name.toLowerCase().includes(query.toLowerCase())
      || planet.latin.toLowerCase().includes(query.toLowerCase())
      || planet.description.toLowerCase().includes(query.toLowerCase()))),
  [filter, query]);

  const select = (planet: PlanetData) => {
    setOpen(planet);
    setSelected(planet.id);
    discover(planet.id);
  };

  const prepare = (id: PlanetData['id']) => {
    setSelected(id);
    startFlight(id);
  };

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <SectionTitle eyebrow="OSMON JISMLARI KATALOGI" title="Sayyoralar" subtitle="Quyosh tizimining 18 jismi: ilmiy ma’lumotlar, sirt muhiti va tadqiqot imkoniyatlari." />
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {FILTERS.map((item) => (
          <button key={item.id} onClick={() => setFilter(item.id)} className={`chip transition ${filter === item.id ? 'chip-active' : 'hover:border-white/30'}`}>{item.label}</button>
        ))}
        <div className="ml-auto flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3">
          <Search size={14} className="text-slate-500" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nomi, lotincha yoki tavsif..." className="w-52 bg-transparent py-2 text-[12px] text-slate-200 placeholder:text-slate-600" />
        </div>
      </div>
      <p className="mb-4 font-mono text-[10px] uppercase tracking-widest text-slate-600">{filtered.length} / {PLANETS.length} jism ko‘rsatilmoqda</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((planet) => (
          <motion.button whileHover={{ y: -4 }} key={planet.id} onClick={() => select(planet)} className="glass glass-hover group overflow-hidden text-left">
            <div className="relative h-40 overflow-hidden bg-gradient-to-b from-[#060d19] to-[#030810]">
              <div className="absolute inset-0 grid-bg opacity-20" />
              <div className="planet-orb absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 transition-transform duration-500 group-hover:scale-110" style={{ backgroundImage: `url(${planet.texture})`, animationDuration: `${28 + planet.radius * 8}s` }} />
              {planet.ringTexture && <div className="absolute left-1/2 top-1/2 h-8 w-44 -translate-x-1/2 -translate-y-1/2 rotate-[-18deg] rounded-[50%] border-2 border-[#d9c493]/40" />}
              <div className="absolute left-3 top-3 flex items-center gap-1.5">
                {discovered.includes(planet.id) && <StatusDot active color="#4de3ff" />}
                <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500">{planet.parent ? 'YO‘LDOSH' : planet.kind}</span>
              </div>
              <span className="absolute bottom-3 right-3 font-mono text-[9px] text-slate-600">{planet.distanceAu} AU</span>
            </div>
            <div className="border-t border-white/[0.06] px-4 py-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-white">{planet.name}</h3>
                {planet.walkable ? <MoonStar size={14} className="text-cyan-300/70" /> : <Orbit size={14} className="text-orange-300/70" />}
              </div>
              <p className="mt-1 text-[11px] text-slate-500">{planet.latin} · {planet.diameterKm.toLocaleString('uz-UZ')} km</p>
              <p className="mt-3 line-clamp-2 text-[11px] leading-relaxed text-slate-400">{planet.description}</p>
              <div className="mt-4 flex items-center gap-1 text-[10px] text-cyan-300/70 group-hover:text-cyan-100">Batafsil <ArrowUpRight size={12} /></div>
            </div>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-[#02050b]/85 p-4 backdrop-blur-md" onClick={() => setOpen(null)}>
            <motion.div initial={{ y: 24, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 16, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="glass-strong relative max-h-[92vh] w-full max-w-2xl overflow-hidden">
              <button onClick={() => setOpen(null)} className="absolute right-4 top-4 z-10 text-slate-500 hover:text-white" title="Yopish"><X size={18} /></button>
              <PlanetInfoPanel
                planet={open}
                onFly={() => { prepare(open.id); navigate('/parvoz'); }}
                onLand={() => { prepare(open.id); beginLanding(open.id); navigate('/qonish'); }}
                onOrbit={() => {
                  prepare(open.id);
                  beginLanding(open.id);
                  addToast({ title: 'Orbital missiya', text: `${open.name} faqat orbital kuzatuv rejimida o‘rganiladi.`, kind: 'info' });
                  navigate('/qonish');
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
