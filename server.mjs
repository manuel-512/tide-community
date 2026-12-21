import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { generate, limitedBytes, validateJob } from './provider.mjs';

const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  webp: 'image/webp',
  svg: 'image/svg+xml',
};
const files = new Set([
  'index.html',
  'app.js',
  'studio.js',
  'library.js',
  'style.css',
  'speaker.webp',
  'wave.svg',
]);
const limit = 12 * 1024 ** 2;

export function makeServer({ key = '', request = fetch } = {}) {
  let busy = false;
  return createServer(async (req, res) => {
    const send = (status, type, body) => {
      res.writeHead(status, {
        'Content-Type': type,
        'Cache-Control': 'no-store',
        'Content-Security-Policy':
          "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; media-src blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Cross-Origin-Resource-Policy': 'same-origin',
      });
      res.end(body);
    };
    const json = (status, data) => send(status, 'application/json', JSON.stringify(data));
    const host = req.headers.host;
    const port = req.socket.localPort;
    if (!['127.0.0.1:' + port, 'localhost:' + port].includes(host)) return json(403, { error: 'host' });
    if (req.headers.origin && req.headers.origin !== 'http://' + host)
      return json(403, { error: 'origin' });
    try {
      const path = req.url.split('?')[0];
      if (req.method === 'GET') {
        if (path === '/api/config') return json(200, { ai: !!key });
        const file = path === '/' ? 'index.html' : path.slice(1);
        if (!files.has(file)) return json(404, { error: 'missing' });
        return send(
          200,
          types[file.split('.').pop()],
          await readFile(new URL('./web/' + file, import.meta.url)),
        );
      }
      if (req.method !== 'POST' || path !== '/api/generate') return json(405, { error: 'method' });
      if (req.headers.origin !== 'http://' + host || req.headers['x-tide-action'] !== 'generate')
        return json(403, { error: 'origin' });
      if (!key) return json(503, { error: 'disabled' });
      if (req.headers['content-type'] !== 'application/json') return json(415, { error: 'format' });
      if (+req.headers['content-length'] > limit) return json(413, { error: 'size' });
      if (busy) return json(409, { error: 'busy' });
      busy = true;
      try {
        let job;
        try {
          job = JSON.parse((await limitedBytes(req, limit)).toString());
          validateJob(job);
        } catch (e) {
          return json(e instanceof RangeError ? 413 : 400, { error: 'input' });
        }
        const { mime, bytes } = await generate(job, key, request);
        send(200, mime, bytes);
      } finally {
        busy = false;
      }
    } catch {
      if (!res.headersSent) json(502, { error: 'failed' });
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.loadEnvFile(new URL('./.env', import.meta.url));
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  const port = Number(process.env.PORT || 4310);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Invalid PORT');
  makeServer({ key: process.env.TIDE_FAL_KEY?.trim() }).listen(
    port,
    process.env.TIDE_CONTAINER === '1' ? '0.0.0.0' : '127.0.0.1',
    () => console.log('TIDE Community  http://127.0.0.1:' + port),
  );
}
