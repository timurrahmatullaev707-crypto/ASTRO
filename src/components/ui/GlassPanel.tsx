import type { ReactNode } from 'react';

interface GlassPanelProps {
  eyebrow?: string;
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  accent?: 'cyan' | 'solar' | 'plain';
}

export function GlassPanel({ eyebrow, title, actions, children, className = '', accent = 'cyan' }: GlassPanelProps) {
  const border = accent === 'solar' ? 'border-orange-300/20' : accent === 'plain' ? 'border-white/10' : 'border-cyan-400/15';
  return (
    <section className={`glass relative overflow-hidden ${border} ${className}`}>
      {(eyebrow || title || actions) && (
        <header className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
          <div>
            {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
            {title && <h2 className="font-display text-[15px] font-semibold tracking-wide text-white">{title}</h2>}
          </div>
          {actions}
        </header>
      )}
      <div className="px-5 py-4">{children}</div>
      <span className="pointer-events-none absolute left-0 top-0 h-px w-20 bg-gradient-to-r from-cyan-300/80 to-transparent" />
    </section>
  );
}

export function SectionTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <p className="eyebrow mb-2">{eyebrow}</p>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-white md:text-4xl">{title}</h1>
      {subtitle && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{subtitle}</p>}
      <div className="glow-line mt-5 w-32" />
    </div>
  );
}
