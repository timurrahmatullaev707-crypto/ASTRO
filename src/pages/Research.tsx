import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Atom, BookOpen, Database, FlaskConical, History, Info, Microscope, Satellite, Sparkles } from 'lucide-react';
import { GlassPanel, SectionTitle } from '@/components/ui/GlassPanel';
import { ProgressBar, Stat, StatusDot } from '@/components/ui/Indicators';
import { BODY_MAP, PLANETS, SURFACE_POINTS } from '@/data/planets';
import { MISSIONS } from '@/data/missions';
import { useAppStore } from '@/store/useAppStore';
import type { JournalKind } from '@/types';

const SAMPLE_POINTS = SURFACE_POINTS.filter((point) => Boolean(point.sampleId));
const SAMPLE_NAMES: Record<string, string> = Object.fromEntries(
  SAMPLE_POINTS.map((point) => [point.sampleId as string, point.name]),
);
const TOTAL_SAMPLES = SAMPLE_POINTS.length;

const JOURNAL_KINDS: Record<JournalKind, { label: string; color: string }> = {
  discovery: { label: 'KASHF', color: '#b98cff' },
  landing: { label: 'QO‘NISH', color: '#ffb765' },
  orbit: { label: 'ORBITA', color: '#4de3ff' },
  visit: { label: 'TASHRIF', color: '#5eead4' },
  sample: { label: 'NAMUNA', color: '#ffcf7a' },
  mission: { label: 'MISSIYA', color: '#5eead4' },
  build: { label: 'QURILISH', color: '#f472b6' },
};

function FullResearch() {
  const navigate = useNavigate();
  const samples = useAppStore((s) => s.samples);
  const discovered = useAppStore((s) => s.discovered);
  const events = useAppStore((s) => s.events);
  const completed = useAppStore((s) => s.completedMissions);
  const journal = useAppStore((s) => s.journal);
  const visited = SURFACE_POINTS.filter((p) => p.kind !== 'sample' && (events[`visit:${p.id}`] ?? 0) > 0);
  const totalPoints = SURFACE_POINTS.length;
  const donePoints = samples.length + visited.length;
  const timeline = [...journal].sort((a, b) => a.at - b.at);

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <SectionTitle eyebrow="ILMIY JURNAL" title="Tadqiqotlar" subtitle="Yig‘ilgan namunalar, tashrif buyurgan nuqtalar va kashfiyotlar jurnali." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <GlassPanel eyebrow="NAMUNALAR" title={`${samples.length} / ${TOTAL_SAMPLES}`} actions={<FlaskConical size={16} className="text-cyan-300/70" />}>
          <ProgressBar value={TOTAL_SAMPLES ? (samples.length / TOTAL_SAMPLES) * 100 : 0} label="TO‘PLANGAN NAMUNALAR" color="#ffb765" />
        </GlassPanel>
        <GlassPanel eyebrow="TADQIQOT NUQTALARI" title={`${donePoints} / ${totalPoints}`} actions={<Microscope size={16} className="text-cyan-300/70" />}>
          <ProgressBar value={(donePoints / totalPoints) * 100} label="O‘RGANILGAN NUQTALAR" />
        </GlassPanel>
        <GlassPanel eyebrow="KASHFIYOTLAR" title={`${discovered.length} / ${PLANETS.length}`} actions={<Satellite size={16} className="text-cyan-300/70" />}>
          <ProgressBar value={(discovered.length / PLANETS.length) * 100} label="KOINOT XARITASI" color="#b98cff" />
        </GlassPanel>
        <GlassPanel eyebrow="MISSIYALAR" title={`${completed.length} / ${MISSIONS.length}`} actions={<Atom size={16} className="text-cyan-300/70" />}>
          <ProgressBar value={(completed.length / MISSIONS.length) * 100} label="BAJARILGAN VAZIFALAR" color="#5eead4" />
        </GlassPanel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <GlassPanel eyebrow="NAMUNALAR JURNALI" title="To‘plangan materiallar" actions={<Database size={16} className="text-cyan-300/70" />}>
          {samples.length ? (
            <div className="space-y-2">
              {samples.map((sample) => (
                <div key={sample} className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-md bg-orange-400/10 text-orange-200"><FlaskConical size={15} /></span>
                  <div className="flex-1">
                    <p className="font-display text-[12px] text-slate-200">{SAMPLE_NAMES[sample] ?? sample.replace(/_/g, ' ')}</p>
                    <p className="font-mono text-[9px] text-slate-600">ID: {sample.toUpperCase()} · SIMULYATSIYA</p>
                  </div>
                  <StatusDot active color="#5eead4" />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <FlaskConical className="mx-auto mb-3 text-slate-600" size={30} />
              <p className="text-[12px] text-slate-500">Hali namuna to‘planmadi.</p>
              <button onClick={() => navigate('/xarita')} className="mt-4 btn btn-ghost">Sayyoraga uchish</button>
            </div>
          )}
          <p className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-slate-600"><Info size={12} className="mt-0.5 shrink-0" /> Namunalar simulyatsiya qilingan; real material tahlili amalga oshirilmaydi.</p>
        </GlassPanel>

        <GlassPanel eyebrow="KASHF QILINGAN JISMLAR" title="Sayyora katalogi" actions={<BookOpen size={16} className="text-cyan-300/70" />}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PLANETS.map((planet) => {
              const found = discovered.includes(planet.id);
              return (
                <button key={planet.id} onClick={() => navigate('/sayyoralar')} className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition ${found ? 'border-cyan-300/20 bg-cyan-400/[0.04]' : 'border-white/[0.06] bg-white/[0.01] opacity-50'}`}>
                  <span className="h-7 w-7 shrink-0 rounded-full border border-white/20" style={{ background: `radial-gradient(circle at 35% 30%, ${planet.accent}, ${planet.color} 60%, #08111c)` }} />
                  <span className="min-w-0">
                    <span className="block truncate font-display text-[11px] text-slate-200">{planet.name}</span>
                    <span className="block font-mono text-[8px] text-slate-600">{found ? `${planet.diameterKm.toLocaleString('uz-UZ')} km` : 'NOMA’LUM'}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Stat label="O‘rganilgan kraterlar" value={visited.filter((p) => p.kind === 'landmark').length} />
            <Stat label="Stansiyalar" value={visited.filter((p) => p.kind === 'station').length} accent />
          </div>
        </GlassPanel>
      </div>

      <GlassPanel eyebrow="JURNAL XRONOLOGIYASI" title="Voqealar tartibi" actions={<History size={16} className="text-cyan-300/70" />} className="mt-4">
        {timeline.length ? (
          <div className="relative max-h-[420px] space-y-3 overflow-y-auto border-l border-cyan-300/15 pl-5">
            {timeline.map((entry) => {
              const meta = JOURNAL_KINDS[entry.kind];
              const bodyName = entry.bodyId === 'space' ? 'Koinot' : BODY_MAP[entry.bodyId]?.name ?? entry.bodyId;
              const time = new Date(entry.at).toLocaleString('uz-UZ', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
              return (
                <div key={entry.id} className="relative rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                  <span className="absolute -left-[24px] top-4 h-2 w-2 rounded-full ring-2 ring-[#08111c]" style={{ background: meta.color, boxShadow: `0 0 8px ${meta.color}` }} />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border px-1.5 py-0.5 font-mono text-[8px] tracking-wider" style={{ borderColor: `${meta.color}55`, color: meta.color, background: `${meta.color}12` }}>{meta.label}</span>
                    <span className="font-display text-[12px] text-slate-200">{entry.title}</span>
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{entry.detail}</p>
                  <p className="mt-1 font-mono text-[9px] text-slate-600">{bodyName} · {time}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-8 text-center">
            <History className="mx-auto mb-3 text-slate-600" size={30} />
            <p className="text-[12px] text-slate-500">Hali jurnal yozuvi yo‘q.</p>
            <button onClick={() => navigate('/koinot')} className="mt-4 btn btn-ghost">Kashf qilishni boshlash</button>
          </div>
        )}
      </GlassPanel>

      <div className="mt-4 glass flex items-start gap-4 border-amber-300/15 bg-amber-400/[0.03] px-5 py-4">
        <Sparkles className="mt-0.5 shrink-0 text-amber-200/70" size={18} />
        <div>
          <p className="font-display text-[13px] text-amber-100/90">Ilmiy aniqlik haqida</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Astrofizik ko‘rsatkichlar NASA, USGS va ESA ochiq ma’lumotlariga asoslangan. {Object.values(BODY_MAP).filter((b) => b.walkable).map((b) => b.name).join(', ')} sirtlari va barcha qo‘nish ketma-ketliklari vizual rekonstruksiya hamda ta’limiy approximatsiyadir.
          </p>
        </div>
      </div>
    </div>
  );
}

function DemoResearch() {
  const navigate = useNavigate();
  const samples = useAppStore((s) => s.samples);
  const discovered = useAppStore((s) => s.discovered);
  const journal = useAppStore((s) => s.journal);
  const events = useAppStore((s) => s.events);
  const landed = Object.keys(events).some((key) => key.startsWith('event:land:'));
  const latest = [...journal].sort((a, b) => b.at - a.at).slice(0, 5);
  const ready = samples.length > 0;

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <SectionTitle eyebrow="DEMO · 3-QADAM" title="Natija jurnali" subtitle="Tanlash, qo‘nish va namuna olish — hammasi shu jurnalda qayd etiladi." />
      <div className="grid gap-3 md:grid-cols-3">
        <GlassPanel eyebrow="1 · TANLASH" title={`${discovered.length} jism`} actions={<Satellite size={16} className="text-cyan-300/70" />}>
          <p className="text-[11px] leading-relaxed text-slate-400">3D xaritadan jism tanlab, uning haqiqiy ma’lumotlarini o‘qidingiz.</p>
        </GlassPanel>
        <GlassPanel eyebrow="2 · QO‘NISH" title={landed ? 'Bajarildi' : 'Navbatda'} actions={<Microscope size={16} className="text-cyan-300/70" />}>
          <p className="text-[11px] leading-relaxed text-slate-400">{landed ? 'Qattiq sirtga yoki gaz giganti atmosferasiga qo‘ndingiz.' : '8 sayyoradan birini tanlab, unga qo‘ning.'}</p>
        </GlassPanel>
        <GlassPanel eyebrow="3 · NAMUNA" title={`${samples.length} dona`} actions={<FlaskConical size={16} className="text-cyan-300/70" />}>
          <p className="text-[11px] leading-relaxed text-slate-400">Namuna simulyatsiya qilingan; real material tahlili yo‘q.</p>
        </GlassPanel>
      </div>

      <GlassPanel eyebrow="JURNAL" title="Oxirgi voqealar" className="mt-4" actions={<History size={16} className="text-cyan-300/70" />}>
        {latest.length ? (
          <div className="space-y-2">
            {latest.map((entry) => (
              <div key={entry.id} className="flex items-start gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cyan-300" />
                <div>
                  <p className="font-display text-[12px] text-slate-200">{entry.title}</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">{entry.detail}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-6 text-center text-[12px] text-slate-500">Hali voqea yo‘q. Koinotga chiqib birinchi jismni tanlang.</p>
        )}
      </GlassPanel>

      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className={`relative mt-4 overflow-hidden rounded-2xl border px-6 py-7 ${
          ready ? 'border-emerald-300/30 bg-gradient-to-r from-emerald-400/[0.08] via-cyan-400/[0.06] to-orange-400/[0.06]' : 'border-amber-300/15 bg-amber-400/[0.03]'
        }`}
      >
        {ready && (
          <div className="pointer-events-none absolute inset-0">
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className="absolute h-1 w-1 rounded-full bg-cyan-200/70 animate-wow-float"
                style={{ left: `${(i * 37 + 8) % 96}%`, top: `${(i * 23 + 12) % 82}%`, animationDelay: `${i * 0.18}s` }}
              />
            ))}
          </div>
        )}
        <div className="relative flex items-start gap-5">
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border ${ready ? 'border-emerald-300/40 bg-emerald-400/10 text-emerald-200' : 'border-amber-300/30 bg-amber-400/10 text-amber-200'}`}>
            <Sparkles size={22} />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300/70">{ready ? 'DEMO YAKUNLANDI · 3/3' : 'DEMO DAVOM ETMOQDA'}</p>
            <p className={`mt-2 font-display text-2xl font-semibold tracking-tight md:text-3xl ${ready ? 'wow-gradient' : 'text-white'}`}>
              {ready ? 'Muammo yechildi. 3D ishladi.' : 'Namunani olgach natija chiqadi.'}
            </p>
            <p className="mt-2 max-w-2xl text-[12px] leading-relaxed text-slate-300">
              {ready
                ? 'Sayyorani tanladingiz, uning orbitasini ko‘rdingiz, sirtga yoki atmosferaga qo‘ndingiz va natijani jurnalga yozdingiz. 2D rasmda ko‘rinmaydigan jarayon endi tajriba bo‘ldi.'
                : 'Koinotga qaytib sayyora tanlang, qo‘ning va natijani jurnalda ko‘ring.'}
            </p>
          </div>
        </div>
      </motion.div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => navigate('/')} className="btn btn-ghost">Bosh sahifa</button>
        <button onClick={() => navigate('/koinot')} className="btn btn-primary">Yana kashf qilish</button>
      </div>
      <p className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-slate-600"><Info size={12} className="mt-0.5 shrink-0" /> Ma’lumotlar NASA/USGS/ESA manbalariga asoslangan. Vizual simulyatsiya ta’limiy maqsadga xizmat qiladi.</p>
    </div>
  );
}

export default function Research() {
  const demoMode = useAppStore((s) => s.demoMode);
  return demoMode ? <DemoResearch /> : <FullResearch />;
}
