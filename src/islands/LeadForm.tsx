import { useEffect, useState } from 'preact/hooks';
import { reachGoal } from '../lib/analytics';

type Props = { endpoint: string; placeholder: string; thanks: string; channelCta: string; channelUrl: string; telegramUrl: string };

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

function readUtm(): Record<string, string> {
  const fromUrl = Object.fromEntries(UTM_KEYS.map((k) => [k, new URLSearchParams(location.search).get(k) || '']).filter(([, v]) => v));
  if (Object.keys(fromUrl).length) sessionStorage.setItem('utm', JSON.stringify(fromUrl));
  try { return JSON.parse(sessionStorage.getItem('utm') || '{}'); } catch { return {}; }
}

export default function LeadForm({ endpoint, placeholder, thanks, channelCta, channelUrl, telegramUrl }: Props) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [err, setErr] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [utm, setUtm] = useState<Record<string, string>>({});

  useEffect(() => {
    setUtm(readUtm());
    const onPrefill = (e: Event) => {
      const d = (e as CustomEvent).detail || {};
      if (d.topic) setTopic(d.topic);
      if (d.context) setMessage((m) => (m ? m + '\n' : '') + d.context);
    };
    window.addEventListener('lead:prefill', onPrefill);
    return () => window.removeEventListener('lead:prefill', onPrefill);
  }, []);

  const submit = async (e: Event) => {
    e.preventDefault();
    const f = e.target as HTMLFormElement;
    const data = Object.fromEntries(new FormData(f).entries()) as Record<string, string>;
    if (!data.telegram?.trim() && !data.phone?.trim()) { setErr('Укажите Telegram или телефон — достаточно одного.'); return; }
    if (!data.consent) { setErr('Нужно согласие на обработку персональных данных.'); return; }
    setErr('');
    if (!endpoint) { setState('error'); return; }
    setState('sending');
    try {
      const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, topic, utm, page: location.href }) });
      if (!r.ok) throw new Error(String(r.status));
      setState('sent');
      reachGoal('form_sent');
    } catch {
      setState('error');
    }
  };

  if (state === 'sent') {
    return (
      <div class="glass msg-in rounded-[28px] p-8 text-center sm:p-12" role="status">
        <div class="mx-auto mb-5 grid size-14 place-items-center rounded-full bg-accent text-2xl text-on-accent" aria-hidden="true">✓</div>
        <h3 class="font-display text-[24px]">{thanks}</h3>
        {channelUrl
          ? <a href={channelUrl} class="btn btn-ghost mt-6">{channelCta} <span class="arrow" aria-hidden="true">→</span></a>
          : <p class="mt-4"><span class="todo">[уточнить: ссылка на Telegram-канал]</span></p>}
      </div>
    );
  }

  const field = 'w-full rounded-2xl border border-line bg-surface-solid px-4 py-3.5 text-[16px] outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20';

  return (
    <form onSubmit={submit} class="glass space-y-4 rounded-[28px] p-6 sm:p-8" noValidate>
      {topic && <p class="rounded-2xl bg-accent-soft px-4 py-2 text-[15px]">Тема: <b>{topic}</b></p>}
      <label class="block"><span class="mb-1.5 block text-[14px] font-medium">Имя</span><input name="name" required autoComplete="name" class={field} /></label>
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="block"><span class="mb-1.5 block text-[14px] font-medium">Telegram</span><input name="telegram" placeholder="@username" class={field} /></label>
        <label class="block"><span class="mb-1.5 block text-[14px] font-medium">или телефон</span><input name="phone" type="tel" autoComplete="tel" placeholder="+7" class={field} /></label>
      </div>
      <label class="block"><span class="mb-1.5 block text-[14px] font-medium">E-mail <span class="text-muted">(необязательно)</span></span><input name="email" type="email" autoComplete="email" class={field} /></label>
      <label class="block"><span class="mb-1.5 block text-[14px] font-medium">Опишите ваш запрос</span>
        <textarea name="message" rows={4} placeholder={placeholder} value={message} onInput={(e) => setMessage((e.target as HTMLTextAreaElement).value)} class={field} />
      </label>
      <label class="flex items-start gap-3 text-[14px] text-muted">
        <input type="checkbox" name="consent" value="yes" class="mt-0.5 size-5 shrink-0 accent-[var(--accent)]" />
        <span>Даю <a href="/consent" target="_blank" class="text-accent underline underline-offset-2">согласие на обработку персональных данных</a> и принимаю <a href="/privacy" target="_blank" class="text-accent underline underline-offset-2">политику</a></span>
      </label>
      {err && <p class="text-[14px] font-medium text-[#d14343]" role="alert">{err}</p>}
      {state === 'error' && (
        <p class="text-[14px]" role="alert">Не получилось отправить заявку. Напишите мне в <a href={telegramUrl} class="text-accent underline">Telegram</a> — отвечу там. {!endpoint && <span class="todo">[уточнить: куда слать заявки]</span>}</p>
      )}
      <button type="submit" disabled={state === 'sending'} class="btn btn-primary w-full justify-center disabled:opacity-60">
        {state === 'sending' ? 'Отправляю…' : 'Отправить заявку'} <span class="arrow" aria-hidden="true">→</span>
      </button>
    </form>
  );
}
