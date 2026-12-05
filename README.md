# wedoonline.ru

Сайт Аллы Богорятских. Astro + Tailwind CSS + Preact (острова), статическая сборка.

## Запуск
```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # готовый сайт в папке dist/
npm run preview      # посмотреть собранную версию
npm run screenshots  # скриншоты 390/1440 px, светлая и тёмная тема (нужен запущенный preview и Playwright)
node scripts/og.mjs  # пересобрать OG-картинку public/og.png
```

## Где править без программиста
- **Все тексты, кнопки, ссылки, цены, сроки, FAQ, кейсы** — `content/site.json`. Меняете текст в кавычках, сохраняете, пересобираете. Пустая строка `""` в цене или сроке показывает плашку `[уточнить]`.
- **Ссылки на соцсети** — `content/site.json` → `links`. UTM-метки добавляются автоматически.
- **Яндекс Метрика** — `content/site.json` → `metrika.counterId`. Счётчик включается только на домене wedoonline.ru и только после согласия в cookie-баннере.
- **Цвета** — `src/styles/global.css`, блок `:root` (светлая тема) и `.dark` (тёмная).
- **Фото** — `src/assets/` (alla-hero.png — первый экран, alla-ok.png — «Обо мне»). Замените файл с тем же именем.

## Заявки
Форма отправляет JSON на адрес из переменной `PUBLIC_FORM_ENDPOINT` (см. `.env.example`).
Обработчик — `server/lead/index.mjs` (serverless-функция): пересылает заявку в Telegram и на почту, ничего не хранит.
Ключи бота и почты задаются в переменных окружения функции, в репозиторий не попадают.
Пока адрес не задан, форма честно говорит «не получилось отправить» и предлагает написать в Telegram.

## SEO и ИИ-индексация
- Весь текст страницы отдаётся готовым HTML (статическая сборка), без зависимости от JavaScript — его читают и поисковики, и ИИ-краулеры.
- `robots.txt` (src/pages/robots.txt.ts) открывает сайт всем, в том числе явно GPTBot, ClaudeBot, PerplexityBot, Google-Extended, YandexBot и другим. Для Яндекса — Clean-param, чтобы UTM не плодили дубли.
- `llms.txt` (src/pages/llms.txt.ts) — краткая выжимка о вас и услугах для ИИ-ассистентов, собирается из `content/site.json` автоматически.
- schema.org: WebSite, Person, ProfessionalService с каталогом услуг и ценами, FAQPage.
- title, description, Open Graph, канонический URL, sitemap.

## Цели Метрики
`form_sent` — заявка отправлена, `telegram_click` — клик по ссылке на Telegram, `quiz_done` — квиз пройден, `calc_used` — калькулятор использован.

## Деплой
Хостинг — Timeweb Cloud (статический сайт). Публикация на wedoonline.ru и смена DNS — только после отдельного «ок».

## Открытые вопросы
См. `TODO.md`.
