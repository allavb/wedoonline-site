// robots.txt: открываем сайт поисковикам и ИИ-краулерам (поиск и ответы ИИ-ассистентов).
const aiBots = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',            // OpenAI
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',        // Anthropic
  'PerplexityBot', 'Perplexity-User',                    // Perplexity
  'Google-Extended', 'Applebot', 'Applebot-Extended',    // Google Gemini, Apple
  'bingbot', 'DuckAssistBot', 'Amazonbot', 'meta-externalagent',
  'MistralAI-User', 'CCBot',
  'YandexBot', 'YandexAdditional',                        // Яндекс (поиск, Нейро, Алиса)
];
export function GET() {
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    ...aiBots.flatMap((b) => [`User-agent: ${b}`, 'Allow: /', '']),
    'User-agent: Yandex',
    'Allow: /',
    'Clean-param: utm_source&utm_medium&utm_campaign&utm_content&utm_term',
    '',
    'Sitemap: https://wedoonline.ru/sitemap-index.xml',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
