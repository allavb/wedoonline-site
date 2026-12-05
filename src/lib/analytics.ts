// Цели Яндекс Метрики. Если счётчик не подключён, вызовы просто игнорируются.
export type Goal = 'form_sent' | 'telegram_click' | 'quiz_done' | 'calc_used';
export function reachGoal(goal: Goal) {
  const w = window as any;
  if (typeof w.ym === 'function' && w.__ymId) w.ym(w.__ymId, 'reachGoal', goal);
}
export function prefillLead(detail: { topic?: string; context?: string }) {
  window.dispatchEvent(new CustomEvent('lead:prefill', { detail }));
}
