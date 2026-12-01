import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

function ToastItem({ id, title, text, kind }: { id: string; title: string; text: string; kind: string }) {
  const remove = useAppStore((s) => s.removeToast);
  useEffect(() => {
    const timer = window.setTimeout(() => remove(id), 5500);
    return () => window.clearTimeout(timer);
  }, [id, remove]);
  const Icon = kind === 'success' ? CheckCircle2 : kind === 'warning' ? TriangleAlert : Info;
  const color = kind === 'success' ? 'text-emerald-300' : kind === 'warning' ? 'text-orange-300' : 'text-cyan-300';
  return (
    <motion.div
      initial={{ opacity: 0, x: 40, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 30, scale: 0.96 }}
      className="glass-strong flex w-[320px] items-start gap-3 border-l-2 border-l-cyan-300/60 px-4 py-3"
    >
      <Icon size={17} className={`mt-0.5 shrink-0 ${color}`} />
      <div className="min-w-0 flex-1">
        <p className="font-display text-xs font-semibold text-white">{title}</p>
        <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{text}</p>
      </div>
      <button onClick={() => remove(id)} className="text-slate-500 transition hover:text-white" aria-label="Yopish"><X size={14} /></button>
    </motion.div>
  );
}

export function ToastHost() {
  const toasts = useAppStore((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[90] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => <div key={toast.id} className="pointer-events-auto"><ToastItem {...toast} /></div>)}
      </AnimatePresence>
    </div>
  );
}
