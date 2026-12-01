import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Database, Send, Sparkles, UserRound, WifiOff } from 'lucide-react';
import { GlassPanel, SectionTitle } from '@/components/ui/GlassPanel';
import { StatusDot } from '@/components/ui/Indicators';
import { askAstroGuide, isAiConfigured } from '@/services/astroGuideService';
import { audio } from '@/systems/audio/audioManager';
import { useAppStore } from '@/store/useAppStore';
import type { ChatMessage, GuideFallbackReason } from '@/types';

const FALLBACK_NOTES: Record<GuideFallbackReason, string> = {
  not_configured: 'AI sozlanmagan — javob mahalliy bilim bazasidan olingan.',
  endpoint_error: 'AI serveridan javob olinmadi — javob mahalliy bilim bazasidan olingan.',
};

const SUGGESTIONS = [
  'Mars haqida gapirib ber',
  'Parvoz qanday boshqariladi?',
  'Yevropada suv bormi?',
  'Titanning metan ko‘llari nima?',
  'Qora tuynuk nima?',
];

const uid = () => Math.random().toString(36).slice(2);

const greeting: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Assalomu alaykum! Men ASTROX astronomiya yordamchisi. Sayyoralar, orbitalar, missiyalar va boshqaruv haqida savol bering.',
  source: 'local',
  time: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
};

export default function AstroGuide() {
  const [messages, setMessages] = useState<ChatMessage[]>([greeting]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const addToast = useAppStore((s) => s.addToast);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    const time = () => new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessage = { id: uid(), role: 'user', text: question, source: 'ai', time: time() };
    setMessages((current) => [...current, userMessage]);
    setInput('');
    setBusy(true);
    audio.playUi();
    const response = await askAstroGuide(question, messages);
    const fallbackReason = response.fallbackReason;
    setMessages((current) => [...current, {
      id: uid(), role: 'assistant', text: response.text, source: response.source,
      ...(fallbackReason ? { fallbackReason } : {}), time: time(),
    }]);
    setBusy(false);
    if (response.source === 'local') {
      addToast({
        title: 'Mahalliy bilim bazasi',
        text: (fallbackReason && FALLBACK_NOTES[fallbackReason]) || 'Javob mahalliy bilim bazasidan olingan.',
        kind: 'info',
      });
    }
  };

  return (
    <div className="px-4 py-6 md:px-7 md:py-8">
      <SectionTitle eyebrow="AI ASTRONOMIYA YO‘RIQCHISI" title="ASTROGUIDE" subtitle="Koinot haqidagi savollaringizga javob oling. Tanlangan rejim aniq ko‘rsatiladi." />
      <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
        <div className="glass-strong flex h-[640px] flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="relative grid h-10 w-10 place-items-center rounded-xl border border-cyan-300/30 bg-cyan-400/[0.08]"><Bot size={20} className="text-cyan-200" /></div>
              <div>
                <p className="font-display text-sm font-semibold text-white">ASTROGUIDE</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500"><StatusDot active color={isAiConfigured ? '#5eead4' : '#ffb765'} /> {isAiConfigured ? 'AI server sozlangan' : 'Mahalliy bilim bazasi'}</p>
              </div>
            </div>
            <span className="chip"><Sparkles size={10} className="text-cyan-300" /> UZBEKCHA</span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.div key={message.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                  {message.role === 'assistant' && <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-cyan-300/25 bg-cyan-400/[0.08] text-cyan-200"><Bot size={14} /></span>}
                  <div className={`max-w-[82%] rounded-xl border px-4 py-3 ${message.role === 'user' ? 'border-cyan-300/25 bg-cyan-400/[0.08]' : 'border-white/[0.07] bg-white/[0.025]'}`}>
                    {message.role === 'assistant' && message.source === 'local' && (
                      <span className="mb-2 inline-flex items-center gap-1 rounded-md border border-amber-300/25 bg-amber-400/[0.07] px-2 py-1 font-mono text-[9px] tracking-wide text-amber-200/80">
                        <Database size={10} /> Mahalliy bilim bazasi
                      </span>
                    )}
                    <p className="whitespace-pre-line text-[12px] leading-relaxed text-slate-200">{message.text}</p>
                    {message.role === 'assistant' && message.source === 'local' && message.fallbackReason && (
                      <p className="mt-2 flex items-start gap-1 text-[10px] leading-relaxed text-amber-200/60">
                        <WifiOff size={10} className="mt-0.5 shrink-0" /> {FALLBACK_NOTES[message.fallbackReason]}
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2 font-mono text-[9px] text-slate-600">
                      <span>{message.time}</span>
                      {message.role === 'assistant' && message.source === 'ai' && <span className="text-emerald-300/70">AI SERVER</span>}
                    </div>
                  </div>
                  {message.role === 'user' && <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300"><UserRound size={14} /></span>}
                </motion.div>
              ))}
            </AnimatePresence>
            {busy && <div className="flex items-center gap-2 text-[11px] text-slate-500"><span className="h-2 w-2 animate-blink rounded-full bg-cyan-300" /> Javob tayyorlanmoqda...</div>}
            <div ref={bottom} />
          </div>

          <div className="border-t border-white/[0.07] p-4">
            <div className="mb-3 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((suggestion) => (
                <button key={suggestion} onClick={() => void send(suggestion)} className="chip hover:border-cyan-300/40 hover:text-cyan-100">{suggestion}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); void send(input); }} className="flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Savolingizni yozing..." className="flex-1 rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-[13px] text-slate-100 transition placeholder:text-slate-600 focus:border-cyan-300/50" />
              <button type="submit" disabled={!input.trim() || busy} className="btn btn-primary !px-4"><Send size={16} /></button>
            </form>
          </div>
        </div>

        <div className="space-y-4">
          <GlassPanel eyebrow="ULANISH HOLATI" title={isAiConfigured ? 'AI server sozlangan' : 'Ofline rejim'} accent={isAiConfigured ? 'cyan' : 'solar'}>
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
              {isAiConfigured ? <Sparkles size={13} className="mt-0.5 shrink-0 text-emerald-300" /> : <WifiOff size={13} className="mt-0.5 shrink-0 text-amber-300" />}
              {isAiConfigured
                ? 'AI serveri sozlangan. Kalitlar frontendga yuborilmaydi; server javob bermasa mahalliy bilim bazasiga o‘tiladi.'
                : 'AI kaliti ta’minlanmagan. Javoblar mahalliy bilim bazasidan olinadi — bu haqiqiy AI ulanishi emas.'}
            </p>
            <div className="mt-4 flex items-center gap-2 text-[10px] text-slate-500"><Database size={12} className="text-cyan-300" /> Bilim bazasi: sayyoralar, missiyalar, boshqaruv</div>
          </GlassPanel>
          <GlassPanel eyebrow="NAMUNA SAVOLLAR" title="Nima so‘rash mumkin?">
            <ul className="space-y-2 text-[11px] leading-relaxed text-slate-400">
              <li>• Sayyoraning massasi va atmosferasi</li>
              <li>• Parvoz va sirt boshqaruvi tugmalari</li>
              <li>• Missiya maqsadlari va bajarish usuli</li>
              <li>• Astronomik hodisalar va ilmiy manbalar</li>
            </ul>
            <p className="mt-4 text-[10px] leading-relaxed text-slate-600">AI javoblari ilmiy faktlardan farq qilishi mumkin. Muhim ma’lumotlarni NASA/USGS manbalari bilan tekshiring.</p>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
