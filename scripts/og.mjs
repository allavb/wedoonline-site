// Генерация OG-картинки 1200×630: node scripts/og.mjs (нужен Playwright)
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const photo = 'data:image/png;base64,' + readFileSync('src/assets/alla-hero.png').toString('base64');
const font = (p) => 'data:font/woff2;base64,' + readFileSync(p).toString('base64');
const unb = font('node_modules/@fontsource-variable/unbounded/files/unbounded-cyrillic-wght-normal.woff2');
const man = font('node_modules/@fontsource-variable/manrope/files/manrope-cyrillic-wght-normal.woff2');
const unbL = font('node_modules/@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2');
const manL = font('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2');
const html = `<html><head><style>
@font-face{font-family:U;src:url(${unb});unicode-range:U+0400-04FF} @font-face{font-family:U;src:url(${unbL});unicode-range:U+0000-024F} @font-face{font-family:M;src:url(${man});unicode-range:U+0400-04FF} @font-face{font-family:M;src:url(${manL});unicode-range:U+0000-024F,U+2014}
body{margin:0;width:1200px;height:630px;background:#f7f8fc;font-family:M;position:relative;overflow:hidden}
.g{position:absolute;inset:0;background:radial-gradient(40% 60% at 80% 40%,#e8ecff,transparent 70%),radial-gradient(35% 50% at 10% 90%,#f3eeff,transparent 70%)}
.t{position:absolute;left:72px;top:96px;width:690px}
.e{color:#3b5bfd;font-size:20px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
h1{font-family:U;font-weight:500;font-size:60px;line-height:1.1;margin:24px 0 0;color:#1c1f26;letter-spacing:-.02em}
.s{margin-top:28px;font-size:24px;color:#5b6170}
.p{position:absolute;right:60px;top:60px;width:340px;height:510px;border-radius:36px;overflow:hidden;background:#e8ecff}
.p img{width:100%;height:100%;object-fit:cover;object-position:top}
.d{position:absolute;left:72px;bottom:64px;font-family:U;font-size:22px;color:#1c1f26}.d b{color:#3b5bfd}
</style></head><body><div class=g></div><div class=t><div class=e>Алла Богорятских</div>
<h1>ИИ-агенты и автоматизация для экспертов и бизнеса</h1><div class=s>Отчёты, заявки и ответы клиентам — без вашего участия</div></div>
<div class=p><img src="${photo}"></div><div class=d>wedoonline<b>.</b>ru</div></body></html>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(html); await p.waitForTimeout(500);
await p.screenshot({ path: 'public/og.png' }); await b.close();
