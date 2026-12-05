// llms.txt — краткое описание сайта для ИИ-ассистентов (https://llmstxt.org). Собирается из content/site.json.
import site from '../../content/site.json';
const clean = (s: string) => s.replace(/\s*\[уточнить[^\]]*\]/g, '').trim();
export function GET() {
  const s = site as any;
  const lines = [
    '# Алла Богорятских — ИИ-агенты и автоматизация для экспертов и бизнеса',
    '',
    `> ${s.seo.description}`,
    '',
    'Алла Богорятских собирает ИИ-агентов, автоматизации и дашборды для экспертов, онлайн-школ, малого бизнеса и предпринимателей..',
    '',
    '## Услуги',
    ...s.services.items.map((i: any) => `- ${i.title}${i.price ? ` (${i.price}${i.term ? `, ${i.term}` : ''})` : ''}${i.badge ? ` — ${i.badge.toLowerCase()}` : ''}: ${clean(i.text)}`),
    '',
    '## Направления',
    ...s.directions.items.map((i: any) => `- ${i.title}: ${clean(i.text)}`),
    '',
    '## Как проходит работа',
    ...s.process.steps.map((st: any, n: number) => `${n + 1}. ${st.title} — ${clean(st.text)}`),
    '',
    '## Кому подходит',
    ...s.when.items.map((t: string) => `- ${t}`),
    '',
    '## Обо мне',
    ...s.about.points.map((t: string) => `- ${t}`),
    `- ${s.about.story}`,
    `- Инструменты: ${s.about.tools.join(', ')}`,
    '',
    '## Частые вопросы',
    ...s.faq.items.filter((f: any) => clean(f.a)).flatMap((f: any) => [`### ${f.q}`, clean(f.a), '']),
    '## Контакты',
    s.links.telegram && `- Telegram: ${s.links.telegram}`,
    s.formBot && `- Бот для заявок: https://t.me/${s.formBot.replace('@', '')}`,
    s.links.instagram && `- Instagram: ${s.links.instagram}`,
    '- Сайт и форма заявки: https://wedoonline.ru/#contact',
    '',
  ].filter((l) => l !== undefined && l !== false && l !== '' || l === '');
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
