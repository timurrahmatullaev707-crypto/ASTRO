import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Crosshair, Navigation, Rocket, Satellite } from 'lucide-react';
import { GlassPanel, SectionTitle } from '@/components/ui/GlassPanel';
import { ProgressBar, Stat, StatusDot } from '@/components/ui/Indicators';
import { BODY_MAP, PLANETS } from '@/data/planets';
import { SolarSystemCanvas } from '@/scenes/SolarSystemScene/SolarSystemCanvas';
import { useAppStore } from '@/store/useAppStore';
import type { BodyId } from '@/types';

export default function MapPage() {
  const navigate = useNavigate();
  const selected = useAppStore((s) => s.selectedPlanet);
  const setSelected = useAppStore((s) => s.setSelectedPlanet);
  const discover = useAppStore((s) => s.discover);
  const discovered = useAppStore((s) => s.discovered);
  const startFlight = useAppStore((s) => s.startFlight);
  const shipName = useAppStore((s) => s.shipName);
  const flight = useAppStore((s) => s.flight);
  const [token, setToken] = useState(0);
  const planet = BODY_MAP[selected];

  const select = (id: BodyId) => {
    setSelected(id);
    discover(id);
    setToken((value) => value + 1);
  };

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <SectionTitle eyebrow="NAVIGATSIYA TIZIMI" title="Yulduz xaritasi" subtitle="Quyosh tizimida yo‘nalish tanlang, masofa va missiya ma’lumotlarini ko‘ring." />
      <div className="grid gap-4 xl:grid-cols-[270px_1fr_300px]">
        <GlassPanel eyebrow="OBYEKTLAR" title="Sayohat yo‘nalishi" className="h-fit">
          <div className="max-h-[520px] space-y-1.5 overflow-y-auto pr-1">
            {PLANETS.map((item) => {
              const active = item.id === selected;
              return (
                <button key={item.id} onClick={() => select(item.id)} className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition ${active ? 'border-cyan-300/50 bg-cyan-400/[0.1]' : 'border-transparent hover:border-white/10 hover:bg-white/[0.03]'}`}>
                  <span className="h-6 w-6 shrink-0 rounded-full border border-white/20" style={{ background: `radial-gradient(circle at 32% 30%, ${item.accent}, ${item.color} 55%, #0a1220 100%)`, boxShadow: active ? `0 0 14px ${item.accent}70` : 'none' }} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[12px] text-slate-200">{item.name}</span>
                    <span className="block font-mono text-[9px] text-slate-600">{item.distanceAu} AU · {item.parent ? 'yo‘ldosh' : 'sayyora'}</span>
                  </span>
                  {discovered.includes(item.id) && <StatusDot active color="#4de3ff" />}
                </button>
              );
            })}
          </div>
        </GlassPanel>

        <div className="relative h-[520px] overflow-hidden rounded-xl border border-cyan-400/15 bg-[#03060d]">
          <SolarSystemCanvas mode="map" selected={selected} onSelect={select} focusToken={token} showOrbits showLabels />
          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-md border border-cyan-400/20 bg-black/50 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-cyan-200 backdrop-blur">
            <Crosshair size={12} /> {planet.name} tanlangan
          </div>
          <div className="pointer-events-none absolute bottom-4 left-4 font-mono text-[9px] uppercase tracking-widest text-slate-600">MAP · SOL-SYSTEM / ORBITAL VIEW</div>
        </div>

        <div className="space-y-4">
          <GlassPanel eyebrow="Yo‘NALISH MA’LUMOTI" title={planet.name}>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Masofa" value={planet.distanceAu} unit="AU" accent />
              <Stat label="Orbita" value={planet.orbitalDays.toLocaleString('uz-UZ')} unit="kun" />
              <Stat label="Diametr" value={planet.diameterKm.toLocaleString('uz-UZ')} unit="km" />
              <Stat label="Tortishish" value={planet.gravity} unit="m/s²" />
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between font-mono text-[10px] text-slate-500"><span>Kema</span><span className="text-cyan-100">{shipName}</span></div>
              <div className="flex justify-between font-mono text-[10px] text-slate-500"><span>Joriy holat</span><span className="text-slate-300">{flight.status === 'flying' ? 'Parvozda' : flight.status === 'landed' ? 'Sirt rejimida' : 'Tayyor'}</span></div>
              <ProgressBar value={discovered.includes(selected) ? 100 : 25} label="Kashf qilish" color={discovered.includes(selected) ? '#4de3ff' : '#ffb765'} />
            </div>
            <button onClick={() => { startFlight(selected); navigate('/parvoz'); }} className="btn btn-primary mt-5 w-full">
              <Rocket size={14} /> Yo‘nalishga uchish <ArrowRight size={14} />
            </button>
          </GlassPanel>
          <GlassPanel eyebrow="ESLATMA" title="Xaritadan foydalanish" accent="solar">
            <p className="text-[11px] leading-relaxed text-slate-400">Sichqoncha bilan aylantiring, g‘ildirak bilan yaqinlashing. Sayyora ustiga bosib tanlang. Gaz gigantlariga faqat orbital missiya mavjud.</p>
            <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-500"><Navigation size={12} className="text-cyan-300" /> <Satellite size={12} className="text-cyan-300" /> <Compass size={12} className="text-cyan-300" /> Navigatsiya tizimi faol</div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
