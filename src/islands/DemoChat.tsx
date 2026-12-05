import { useEffect, useState } from 'preact/hooks';

type Msg = { time: string; title: string; lines: string[] };
type Props = { caption: string; agentName: string; agentStatus: string; messages: Msg[] };

const TYPING_MS = 1400;
const READ_MS = 2600;

export default function DemoChat({ caption, agentName, agentStatus, messages }: Props) {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [shown, setShown] = useState(reduced ? messages.length : 0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (reduced) return;
    let t: number;
    if (shown < messages.length) {
      setTyping(true);
      t = window.setTimeout(() => { setTyping(false); setShown((n) => n + 1); }, shown === 0 ? 700 : TYPING_MS);
    } else {
      t = window.setTimeout(() => setShown(0), READ_MS * 2);
    }
    return () => window.clearTimeout(t);
  }, [shown]);

  return (
    <figure class="glass relative w-full overflow-hidden rounded-[28px] shadow-[0_30px_80px_-30px_rgba(28,31,38,.35)]">
      <figcaption class="flex items-center justify-center gap-2 border-b border-line px-4 py-2 text-[13px] text-muted">
        <span class="size-1.5 rounded-full bg-accent" aria-hidden="true" />
        {caption}
      </figcaption>
      <div class="flex items-center gap-3 border-b border-line px-4 py-3">
        <div class="grid size-10 place-items-center rounded-full bg-accent text-on-accent" aria-hidden="true">
          <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3" /><path d="M12 4v4M9 13h.01M15 13h.01M9.5 17h5" /></svg>
        </div>
        <div class="leading-tight">
          <div class="text-[15px] font-semibold">{agentName}</div>
          <div class="text-[12px] text-accent">{typing ? 'печатает…' : agentStatus}</div>
        </div>
      </div>
      <div class="flex h-[330px] flex-col justify-end gap-3 overflow-hidden p-4 [mask-image:linear-gradient(to_bottom,transparent,#000_18%)]" aria-live="polite">
        {messages.slice(0, shown).map((m) => (
          <div key={m.title} class="msg-in max-w-[88%] rounded-2xl rounded-bl-md border border-line bg-surface-solid px-4 py-3 shadow-sm">
            <div class="mb-1 text-[13px] font-semibold text-accent">{m.title}</div>
            <ul class="space-y-0.5 text-[14px] leading-snug">
              {m.lines.map((l) => <li key={l}>{l}</li>)}
            </ul>
            <div class="mt-1 text-right text-[11px] text-muted">{m.time}</div>
          </div>
        ))}
        {typing && (
          <div class="typing flex w-16 items-center justify-center gap-1 rounded-2xl rounded-bl-md border border-line bg-surface-solid py-3" aria-label="Агент печатает">
            <span class="size-1.5 rounded-full bg-muted" /><span class="size-1.5 rounded-full bg-muted" /><span class="size-1.5 rounded-full bg-muted" />
          </div>
        )}
      </div>
    </figure>
  );
}
