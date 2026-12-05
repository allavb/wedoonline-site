// Скриншоты: npm run build && npm run preview, затем npm run screenshots
import { chromium } from 'playwright';
const url = process.env.URL || 'http://localhost:4321/';
const out = process.env.OUT || 'screenshots';
const browser = await chromium.launch();
for (const theme of ['light', 'dark']) {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: theme, deviceScaleFactor: width < 600 ? 2 : 1 });
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'no'));
    await page.goto(url, { waitUntil: 'networkidle' });
    for (let y = 0; y < 40000; y += 700) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(120); }
    await page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible')); });
    await page.waitForTimeout(5500); // дать демо-чату показать сообщения
    await page.screenshot({ path: `${out}/${width}-${theme}-first-screen.png` });
    await page.screenshot({ path: `${out}/${width}-${theme}-full.png`, fullPage: true });
    await page.close();
  }
}
await browser.close();
