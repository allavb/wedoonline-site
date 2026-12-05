// Обработчик заявок с сайта. Подходит для Yandex Cloud Functions (Node.js 22) и любого serverless с похожим API.
// Ничего не хранит и не логирует персональные данные: только пересылает заявку в Telegram и на e-mail.
//
// Переменные окружения (задаются в настройках функции, НЕ в коде):
//   TG_BOT_TOKEN   — токен бота, который присылает заявки
//   TG_CHAT_ID     — чат или пользователь, куда слать
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_TO — для дубля на почту (необязательно)
//   ALLOWED_ORIGIN — https://wedoonline.ru
import nodemailer from 'nodemailer';

const esc = (s = '') => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).slice(0, 2000);

function format(d) {
  const utm = Object.entries(d.utm || {}).map(([k, v]) => `${k}=${esc(v)}`).join(', ');
  return [
    '<b>Новая заявка с сайта</b>',
    d.topic && `Тема: ${esc(d.topic)}`,
    `Имя: ${esc(d.name)}`,
    d.telegram && `Telegram: ${esc(d.telegram)}`,
    d.phone && `Телефон: ${esc(d.phone)}`,
    d.email && `E-mail: ${esc(d.email)}`,
    d.message && `\nЗапрос:\n${esc(d.message)}`,
    utm && `\nUTM: ${utm}`,
    d.page && `Страница: ${esc(d.page)}`,
  ].filter(Boolean).join('\n');
}

export async function handler(event) {
  const origin = process.env.ALLOWED_ORIGIN || '*';
  const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: cors, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: cors, body: '' };

  let d;
  try { d = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString() : event.body); }
  catch { return { statusCode: 400, headers: cors, body: 'bad json' }; }
  if (!d.name || (!d.telegram && !d.phone) || d.consent !== 'yes') return { statusCode: 422, headers: cors, body: 'invalid' };

  const text = format(d);
  const jobs = [];
  if (process.env.TG_BOT_TOKEN && process.env.TG_CHAT_ID) {
    jobs.push(fetch(`https://api.telegram.org/bot${process.env.TG_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: process.env.TG_CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true }),
    }).then((r) => { if (!r.ok) throw new Error('telegram ' + r.status); }));
  }
  if (process.env.SMTP_HOST && process.env.MAIL_TO) {
    const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 465), secure: true, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
    jobs.push(t.sendMail({ from: process.env.SMTP_USER, to: process.env.MAIL_TO, subject: 'Заявка с сайта wedoonline.ru', html: text.replace(/\n/g, '<br>') }));
  }
  const res = await Promise.allSettled(jobs);
  const ok = res.some((r) => r.status === 'fulfilled');
  if (!ok) console.error('lead delivery failed', res.map((r) => r.status === 'rejected' ? String(r.reason).slice(0, 80) : 'ok'));
  return { statusCode: ok ? 200 : 502, headers: cors, body: ok ? 'ok' : 'delivery failed' };
}
