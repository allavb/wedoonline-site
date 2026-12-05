import { useMemo, useRef, useState } from 'preact/hooks';
import { reachGoal, prefillLead } from '../lib/analytics';

type Task = { id: string; label: string; hours: number };
type Props = { tasks: Task[]; rate: number; rateNote: string; cta: string };

const WEEKS = 4.33;
const fmt = (n: number) => Math.round(n).toLocaleString('ru-RU');

export default function Calculator({ tasks, rate, rateNote, cta }: Props) {
  const [on, setOn] = useState<Record<string, boolean>>({ leads: true, reports: true });
  const [hours, setHours] = useState<Record<string, number>>(Object.fromEntries(tasks.map((t) => [t.id, t.hours])));
  const used = useRef(false);

  const weekly = useMemo(() => tasks.reduce((s, t) => s + (on[t.id] ? hours[t.id] : 0), 0), [on, hours]);
  const monthlySaved = weekly * WEEKS * rate;
  const workDays = monthlySaved / 8;

  const touch = () => { if (!used.current) { used.current = true; reachGoal('calc_used'); } };

  const go = () => {
    const picked = tasks.filter((t) => on[t.id]).map((t) => `${t.label} — ${hours[t.id]} ч/нед`);
    prefillLead({ topic: 'Разбор бизнеса', context: `Калькулятор: ${picked.join('; ')}. Оценка экономии — ${fmt(monthlySaved)} ч в месяц.` });
  };

  return (
    <div class="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <fieldset class="glass rounded-[28px] p-5 sm:p-7">
        <legend class="sr-only">Рутинные задачи</legend>
        <ul class="divide-y divide-line">
          {tasks.map((t) => (
            <li key={t.id} class="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <label class="flex cursor-pointer items-center gap-3">
                <input type="checkbox" class="size-5 accent-[var(--accent)]" checked={!!on[t.id]}
                  onChange={(e) => { touch(); setOn({ ...on, [t.id]: (e.target as HTMLInputElement).checked }); }} />
                <span class={on[t.id] ? 'font-medium' : 'text-muted'}>{t.label}</span>
              </label>
              <div class={`flex items-center gap-3 sm:w-56 ${on[t.id] ? '' : 'opacity-40'}`}>
                <input type="range" min={1} max={20} value={hours[t.id]} disabled={!on[t.id]} aria-label={`Часов в неделю: ${t.label}`}
                  class="w-full accent-[var(--accent)]"
                  onInput={(e) => { touch(); setHours({ ...hours, [t.id]: +(e.target as HTMLInputElement).value }); }} />
                <span class="w-16 shrink-0 text-right text-[15px] tabular-nums">{hours[t.id]} ч/нед</span>
              </div>
            </li>
          ))}
        </ul>
      </fieldset>

      <div class="relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-accent p-7 text-on-accent">
        <div class="absolute -right-20 -bottom-20 size-64 rounded-full bg-white/15 blur-3xl" aria-hidden="true" />
        <div aria-live="polite">
          <p class="text-[15px] opacity-85">Вернётся примерно</p>
          <p class="font-display mt-2 text-[56px] leading-none tabular-nums">{fmt(monthlySaved)} <span class="text-[22px]">ч</span></p>
          <p class="mt-2 opacity-85">в месяц — это около {fmt(workDays)} рабочих {plural(Math.round(workDays))}</p>
          <div class="mt-6 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
            <div class="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${Math.min(100, (monthlySaved / 160) * 100)}%` }} />
          </div>
          <p class="mt-2 text-[13px] opacity-75">из 160 рабочих часов в месяц</p>
        </div>
        <div class="relative mt-8">
          <p class="mb-5 text-[13px] leading-snug opacity-80">Формула: часы в неделю × 4,33 × {Math.round(rate * 100)}%. {rateNote}</p>
          <a href="#contact" onClick={go} class="btn w-full justify-center bg-white text-[#1c1f26]">{cta} <span class="arrow" aria-hidden="true">→</span></a>
        </div>
      </div>
    </div>
  );
}

function plural(n: number) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'день';
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'дня';
  return 'дней';
}
