# wedoonline.ru

Сайт Аллы Богорятских. Astro + Tailwind CSS + Preact, статическая сборка.

## Запуск
```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # готовый сайт в папке dist/
npm run preview    # посмотреть собранную версию
npm run screenshots  # скриншоты 390/1440 px, светлая и тёмная тема (нужен запущенный preview и Playwright)
```

## Где править
- **Тексты, кнопки, ссылки, цены** — `content/site.json`. Меняете текст в кавычках, сохраняете, пересобираете.
- **Цвета** — `src/styles/global.css`, блок `:root` (светлая тема) и `.dark` (тёмная).
- **Фото** — положить в `src/assets/`, путь указать в `content/site.json` → `hero.photo`.

## Деплой
Хостинг — Timeweb Cloud (статический сайт). Инструкция появится на этапе деплоя.
Ключи (Telegram-бот, почта) хранятся только в переменных окружения, в репозиторий не попадают.

## Открытые вопросы
См. `TODO.md`.
