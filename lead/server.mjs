// HTTP-обёртка над handler для хостинга, где нужен обычный Node.js-сервер (Timeweb Cloud Apps, VPS).
// Запуск: npm start. Порт берётся из PORT (по умолчанию 3000). Принимает POST на любой путь.
import http from 'node:http';
import { handler } from './index.mjs';

const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; if (body.length > 20000) req.destroy(); });
  req.on('end', async () => {
    try {
      const r = await handler({ httpMethod: req.method, body, isBase64Encoded: false });
      res.writeHead(r.statusCode, r.headers);
      res.end(r.body);
    } catch (e) {
      console.error('handler error', String(e).slice(0, 120));
      res.writeHead(500); res.end('error');
    }
  });
});
server.listen(Number(process.env.PORT || 3000), () => console.log('lead handler up'));
