import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'ghost' | 'solar' | 'plain';

interface TechButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
}

export function TechButton({ variant = 'primary', icon, className = '', children, ...props }: TechButtonProps) {
  const variantClass = {
    primary: 'btn-primary', ghost: 'btn-ghost', solar: 'btn-solar', plain: '',
  }[variant];
  return (
    <button className={`btn ${variantClass} ${className}`} {...props}>
      {icon}
      {children}
    </button>
  );
}

export function ProgressBar({ value, color = '#4de3ff', height = 4, label }: {
  value: number; color?: string; height?: number; label?: string;
}) {
  return (
    <div>
      {label && <div className="mb-1.5 flex justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400"><span>{label}</span><span>{Math.round(value)}%</span></div>}
      <div className="w-full overflow-hidden rounded-full bg-white/[0.06]" style={{ height }}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color, boxShadow: `0 0 12px ${color}70` }} />
      </div>
    </div>
  );
}

export function Stat({ label, value, unit, accent = false }: { label: string; value: string | number; unit?: string; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className={`mt-1 font-mono text-base font-semibold ${accent ? 'text-cyan-200' : 'text-slate-100'}`}>
        {value}<span className="ml-1 text-[10px] font-normal text-slate-500">{unit}</span>
      </p>
    </div>
  );
}

export function KeyCap({ children }: { children: ReactNode }) {
  return <kbd className="inline-grid min-w-6 place-items-center rounded border border-cyan-400/25 bg-cyan-400/[0.07] px-1.5 py-0.5 font-mono text-[10px] text-cyan-100">{children}</kbd>;
}

export function StatusDot({ active, color = '#4de3ff' }: { active: boolean; color?: string }) {
  return (
    <span className="relative inline-flex h-2 w-2">
      {active && <span className="pulse-ring absolute inset-0 rounded-full" style={{ borderColor: color }} />}
      <span className="relative h-2 w-2 rounded-full" style={{ background: active ? color : '#405262', boxShadow: active ? `0 0 10px ${color}` : 'none' }} />
    </span>
  );
}
