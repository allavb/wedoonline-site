import { useState } from 'preact/hooks';
import { reachGoal, prefillLead } from '../lib/analytics';

type Opt = { v: string; label: string };
type Q = { id: string; q: string; options: Opt[] };
type R = { title: string; text: string };
type Props = { questions: Q[]; results: Record<'agent' | 'automation' | 'consult', R>; cta: string };

function pick(a: Record<string, string>): 'agent' | 'automation' | 'consult' {
  if (a.pain === 'start' || a.speed === 'explore') return 'consult';
  if (a.pain === 'routine') return 'agent';
  if (a.pain === 'leads' || a.pain === 'numbers') return a.scale === 'solo' ? 'agent' : 'automation';
  return 'consult';
}

export default function Quiz({ questions, results, cta }: Props) {
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<Record<string, string>>({});
  const done = step >= questions.length;
  const key = done ? pick(ans) : null;
  const res = key ? results[key] : null;

  const choose = (qid: string, v: string) => {
    const next = { ...ans, [qid]: v };
    setAns(next);
    setStep(step + 1);
    if (step + 1 === questions.length) reachGoal('quiz_done');
  };

  const send = () => {
    const ctx = questions.map((q) => `${q.q} — ${q.options.find((o) => o.v === ans[q.id])?.label}`).join('; ');
    prefillLead({ topic: res!.title.replace(/^Вам подойдёт |^Начните с /, ''), context: `Квиз: ${ctx}. Рекомендация: ${res!.title}.` });
  };

  return (
    <div class="glass mx-auto max-w-3xl rounded-[28px] p-6 sm:p-10">
      <div class="mb-8 flex gap-2" aria-hidden="true">
        {questions.map((_, i) => <span key={i} class={`h-1.5 flex-1 rounded-full transition-colors ${i < step ? 'bg-accent' : 'bg-accent-soft'}`} />)}
      </div>
      {!done ? (
        <div key={step} class="msg-in">
          <p class="mb-2 text-[14px] text-muted">Вопрос {step + 1} из {questions.length}</p>
          <h3 class="font-display mb-6 text-[22px] sm:text-[26px]">{questions[step].q}</h3>
          <div class="grid gap-3 sm:grid-cols-2">
            {questions[step].options.map((o) => (
              <button type="button" key={o.v} onClick={() => choose(questions[step].id, o.v)}
                class="card-hover rounded-2xl border border-line bg-surface-solid px-5 py-4 text-left font-medium hover:border-accent">
                {o.label}
              </button>
            ))}
          </div>
          {step > 0 && <button type="button" class="mt-6 text-[15px] text-muted underline-offset-4 hover:underline" onClick={() => setStep(step - 1)}>← Назад</button>}
        </div>
      ) : (
        <div class="msg-in text-center" aria-live="polite">
          <p class="mb-2 text-[14px] text-accent">Рекомендация</p>
          <h3 class="font-display text-[24px] sm:text-[30px]">{res!.title}</h3>
          <p class="mx-auto mt-4 max-w-xl text-muted">{res!.text}</p>
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#contact" onClick={send} class="btn btn-primary">{cta} <span class="arrow" aria-hidden="true">→</span></a>
            <button type="button" class="btn btn-ghost" onClick={() => { setAns({}); setStep(0); }}>Пройти заново</button>
          </div>
        </div>
      )}
    </div>
  );
}
