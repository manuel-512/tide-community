import test from 'node:test';
import { request as httpRequest } from 'node:http';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { makeServer } from '../server.mjs';
import { generate, limitedBytes, validateJob } from '../provider.mjs';
import { zipSet } from '../web/library.js';
import { inspect } from '../scripts/audit.mjs';

const sample = readFileSync(new URL('../web/speaker.webp', import.meta.url));
const job = {
  kind: 'image',
  prompt: 'Keep the controls intact',
  image: 'data:image/webp;base64,' + sample.toString('base64'),
};
const key = randomUUID();

async function start(t, options) {
  const app = makeServer(options);
  await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve));
  t.after(
    () =>
      new Promise((resolve) => {
        app.close(resolve);
        app.closeAllConnections();
      }),
  );
  const base = 'http://127.0.0.1:' + app.address().port;
  const get = (path) => fetch(base + path);
  const post = (data = job, headers = {}) =>
    fetch(base + '/api/generate', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: {
        Origin: base,
        'Content-Type': 'application/json',
        'X-Tide-Action': 'generate',
        ...headers,
      },
    });
  return { get, post, base };
}
test('offline mode serves only public assets', async (t) => {
  const { get, post } = await start(t);
  assert.deepEqual(await (await get('/api/config')).json(), { ai: false });
  for (const path of [
    '/',
    '/app.js',
    '/style.css',
    '/studio.js',
    '/library.js',
    '/wave.svg',
    '/speaker.webp',
  ]) {
    const res = await get(path);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'none'/);
    await res.arrayBuffer();
  }
  for (const path of ['/.env', '/.git/config', '/server.mjs', '/art/speaker.py', '/package.json'])
    assert.equal((await get(path)).status, 404);
  assert.equal((await post()).status, 503);
});
test('no outbound calls on rejected requests', async (t) => {
  let calls = 0;
  const { post } = await start(t, {
    key,
    request() {
      calls++;
    },
  });
  assert.equal((await post(job, { Origin: 'https://example.com' })).status, 403);
  assert.equal((await post(job, { 'X-Tide-Action': '' })).status, 403);
  assert.equal((await post(job, { 'Content-Type': 'text/plain' })).status, 415);
  for (const bad of [
    { kind: 'toString' },
    { prompt: ' ' },
    { prompt: 'x'.repeat(1201) },
    { image: 'https://example.com' },
    { image: 'data:image/png;base64,YWJj' },
  ]) {
    assert.equal((await post({ ...job, ...bad })).status, 400);
  }
  assert.equal(calls, 0);
});
test('only the provider receives authorization, client receives image bytes', async (t) => {
  const { get, post } = await start(t, {
    key,
    request: async (url, opts) => {
      assert.equal(opts.redirect, 'error');
      if (opts.method) {
        assert.equal(opts.headers.Authorization, 'Key ' + key);
        const body = JSON.parse(opts.body);
        assert.equal(body.image_url, job.image);
        assert.equal(body.prompt, job.prompt);
        assert.equal(body.extra, undefined);
        return Response.json({ images: [{ url: 'https://v3.fal.media/photo.webp' }] });
      }
      assert.equal(opts.headers, undefined);
      return new Response(sample);
    },
  });
  assert.deepEqual(await (await get('/api/config')).json(), { ai: true });
  const res = await post({ ...job, extra: 'unused' });
  assert.equal(res.headers.get('content-type'), 'image/webp');
  assert.deepEqual(Buffer.from(await res.arrayBuffer()), sample);
});
test('video response dispatch and media signature', async () => {
  const bytes = Buffer.from('000000186674797069736f6d', 'hex');
  const result = await generate({ ...job, kind: 'video' }, key, async (url, opts) => {
    if (opts.method) {
      assert.match(url, /image-to-video$/);
      return Response.json({ video: { url: 'https://fal.media/test.mp4' } });
    }
    return new Response(bytes);
  });
  assert.equal(result.mime, 'video/mp4');
  assert.deepEqual(result.bytes, bytes);
});
test('untrusted media URLs are rejected before download', async () => {
  for (const url of [
    'http://fal.media/file',
    'https://fal.media.example.com/file',
    'https://example.com' + '@fal.media/file',
    'https://fal.media:9000/file',
  ]) {
    let calls = 0;
    await assert.rejects(
      generate(job, key, async () => {
        calls++;
        return Response.json({ images: [{ url }] });
      }),
      /host/,
    );
    assert.equal(calls, 1);
  }
});
test('one request at a time, no automatic retries or upstream errors in response', async (t) => {
  const wait = Promise.withResolvers(),
    started = Promise.withResolvers();
  let calls = 0;
  const { post } = await start(t, {
    key,
    request: async () => {
      calls++;
      started.resolve();
      await wait.promise;
      throw Error(key);
    },
  });
  const first = post();
  await started.promise;
  assert.equal((await post()).status, 409);
  wait.resolve();
  const res = await first;
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), { error: 'failed' });
  assert.equal(calls, 1);
});
test('stream and field limits', async () => {
  await assert.rejects(limitedBytes([Buffer.alloc(3), Buffer.alloc(2)], 4), RangeError);
  assert.throws(() => validateJob(null));
  assert.throws(() => validateJob({ ...job, kind: ['image'] }));
});
test('ZIP store entries, checksum and directory count', async () => {
  const data = Buffer.from(await (await zipSet(Array(4).fill(new Blob(['123456789'])))).arrayBuffer());
  assert.equal(data.readUInt32LE(0), 0x04034b50);
  assert.equal(data.readUInt32LE(14), 0xcbf43926);
  assert.equal(data.readUInt16LE(data.length - 12), 4);
  assert.equal(data.readUInt32LE(data.readUInt32LE(data.length - 6)), 0x02014b50);
});
test('preflight catches sensitive paths and generated sample values', () => {
  for (const name of ['.env.local', 'private/x', 'data/file', 'id_rsa', 'export.db', 'credentials.json'])
    assert.ok(inspect(name, Buffer.alloc(0)).length);
  assert.equal(inspect('.env.example', Buffer.from('TIDE_FAL_KEY=')).length, 0);
  assert.ok(inspect('config', Buffer.from('TIDE_FAL_KEY=' + randomUUID())).length);
  assert.ok(inspect('notes', Buffer.from('ghp_' + 'a'.repeat(36))).length);
});

test('even a local connection must use an allowed Host header', async (t) => {
  const { base } = await start(t);
  const status = await new Promise((resolve, reject) => {
    const req = httpRequest(base + '/', { headers: { Host: 'example.com' } }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.on('error', reject);
    req.end();
  });
  assert.equal(status, 403);
});
