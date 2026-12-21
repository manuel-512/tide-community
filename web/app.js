import { draw, record, png, videoType } from './studio.js';
import { download, library, zipSet } from './library.js';

const $ = (id) => document.getElementById(id);
const languages = {
  original: ['Save source image', '保存当前原图'],
  studio: ['Studio', '创作台'],
  library: ['Library', '素材库'],
  ai: ['AI tools', 'AI 工具'],
  product: ['Product', '商品设置'],
  reset: ['Reset', '重置'],
  replace: ['Replace or drop image', '换图或拖入图片'],
  name: ['Product name', '商品名称'],
  tagline: ['Tagline', '商品短句'],
  palette: ['Color palette', '主题配色'],
  ratio: ['Aspect ratio', '画面比例'],
  more: ['Brand & selling points', '品牌与卖点'],
  brand: ['Brand', '品牌'],
  detailA: ['Selling point 1', '卖点一'],
  detailB: ['Selling point 2', '卖点二'],
  save: ['Save to library', '存入素材库'],
  local: ['Local rendering · No account', '本地渲染 · 无需登录'],
  storage: [
    'Saved in this browser only. Download a copy before clearing site data.',
    '仅保存在当前浏览器中。清理网站数据前请下载备份。',
  ],
  modes: [
    ['Image set', 'Detail page', 'Video'],
    ['商品套图', '详情长图', '短视频'],
  ],
  colors: [
    ['Cobalt', 'Citrus', 'Mint', 'Iris', 'Sand', 'Graphite'],
    ['钴蓝', '柑橘', '薄荷', '鸢尾', '沙丘', '石墨'],
  ],
  layouts: [
    ['Hero', 'Feature', 'Close-up', 'Poster'],
    ['主视觉', '卖点', '特写', '海报'],
  ],
  kinds: [
    ['Image edit', 'Image to video'],
    ['AI 改图', '图生视频'],
  ],
  templates: ['Prompt presets', '提示词库'],
  prompt: ['Prompt', '提示词'],
  remember: ['Save prompt', '保存提示词'],
  remove: ['Delete', '删除'],
  consent: [
    'Send the current image and prompt to fal.ai for this request. Charges may apply.',
    '同意将当前商品图和提示词发送给 fal.ai，本次请求可能产生费用。',
  ],
  generate: ['Generate & save', '生成并保存'],
  offline: [
    'AI is off. Set TIDE_FAL_KEY in a local .env file and restart. You can still save presets.',
    'AI 未启用。请在本地 .env 中设置 TIDE_FAL_KEY 并重启服务。仍可使用提示词库。',
  ],
  online: [
    'Review your image and prompt before sending. Results go to your local library.',
    '请核对图片和提示词，生成结果会存入本地素材库。',
  ],
  failed: [
    'Generation failed. Check your provider account before retrying.',
    '生成未完成，请先检查服务商任务和账单再重试。',
  ],
  busy: ['Generating… Keep this tab open.', '正在生成，请保持当前页面打开。'],
  unavailable: ['Video export unavailable in this browser', '此浏览器不支持视频导出'],
  saved: ['Saved to library', '已存入素材库'],
  use: ['Use image', '用作商品图'],
  download: ['Download', '下载'],
  invalid: [
    'Use PNG, JPEG or WebP up to 12 MiB and 32 megapixels.',
    '请使用 12 MiB 以内、3200 万像素以内的 PNG、JPEG 或 WebP。',
  ],
  error: [
    'Could not export. Keep this tab active and try a current desktop browser.',
    '导出失败。请保持页面在前台，并使用新版桌面浏览器。',
  ],
  full: ['Storage unavailable. Downloading a copy instead.', '本地存储不可用，已改为下载。'],
  blocked: ['Storage unavailable', '无法使用本地存储'],
  empty: ['No saved assets yet.', '还没有保存的素材。'],
  confirm: ['Delete this asset?', '确认删除这份素材？'],
  play: ['▶ Play', '▶ 播放'],
  pause: ['Ⅱ Pause', 'Ⅱ 暂停'],
  rendering: ['Exporting…', '正在导出…'],
  video: ['Export', '导出'],
  still: ['Export PNG', '导出 PNG'],
  example: [
    ['Pocket Sound', 'Small size. Big sound.', 'TIDE.', 'Take it anywhere.', 'Feel every beat.'],
    ['口袋音箱', '小巧随身，声场不小。', 'TIDE.', '随身携带，随处听。', '感受每一拍。'],
  ],
  presets: [
    [
      'Keep the product shape, controls, color and logo intact. Place it on a sunlit cream pedestal. Soft shadows, no added text.',
      'Slow camera push-in. A soft highlight moves across the product. Preserve its shape, controls, color and logo. No new objects.',
    ],
    [
      '保留商品轮廓、按键、配色与标志。放置在暖白色展台上，斜向自然光，柔和阴影，不加文字。',
      '镜头缓慢推近，柔光掠过商品表面。保持轮廓、按键、配色与标志不变，不添加物件。',
    ],
  ],
  default: ['Studio preset', '默认模板'],
  remembered: ['Prompt saved', '提示词已保存'],
};
function getLocal(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('tide.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function setLocal(key, value) {
  localStorage.setItem('tide.' + key, JSON.stringify(value));
}
let lang = getLocal('lang', navigator.language.startsWith('zh') ? 1 : 0) === 1 ? 1 : 0;
const tr = (k) => languages[k][lang];
const icons = {
  stars: 'M10 3L12.6 10 20 13 12.6 16 10 23 7.4 16 1 13 7.4 10Z M19 1V7M16 4H22',
  upload: 'M12 16V3M7 8L12 3 17 8M3 15V21H21V15',
  plus: 'M12 4V20M4 12H20',
  close: 'M6 6L18 18M18 6L6 18',
  download: 'M12 3V16M7 11L12 16 17 11M3 16V21H21V16',
  layers: 'M2 7L12 2 22 7 12 12ZM2 12L12 17 22 12M2 17L12 22 22 17',
  picture: 'M3 4H21V20H3ZM4 17L10 11 15 16 18 13 21 16M15 9H16',
  detail: 'M5 2H19V22H5ZM9 7H15M9 11H15M9 15H12',
  video: 'M3 5H16V19H3ZM16 10L22 6V18L16 14',
};
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', icons[name]);
  svg.append(path);
  return svg;
}
document.querySelectorAll('[data-icon]').forEach((i) => i.append(icon(i.dataset.icon)));
function button(text, click, style = '') {
  const el = document.createElement('button');
  el.textContent = text;
  el.onclick = click;
  el.className = style;
  return el;
}
function choices(id, options, current, choose, images = []) {
  $(id).replaceChildren(
    ...options.map((text, i) => {
      const el = button(id === 'swatches' ? '' : text, () => choose(i), current === i ? 'active' : '');
      el.setAttribute('aria-pressed', i === current);
      el.setAttribute('aria-label', text);
      if (id === 'swatches') el.title = text;
      if (images[i]) el.prepend(icon(images[i]));
      return el;
    }),
  );
}
let toastTimer;
function toast(text) {
  clearTimeout(toastTimer);
  $('toast').textContent = text;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => ($('toast').hidden = true), 3700);
}
const fields = ['name', 'tagline', 'brand', 'detailA', 'detailB'];
const canvas = $('view');
let original,
  img,
  sourceURL,
  mode = 0,
  ratio = 0,
  color = 0,
  layout = 0,
  playing = false,
  frame,
  cutout = true;
let kind = 0,
  enabled = false,
  assets = [],
  urls = [];
function state() {
  return {
    mode,
    ratio,
    color,
    cutout,
    ...Object.fromEntries(fields.map((key) => [key, $(key).value.trim()])),
  };
}
function render() {
  if (!img) return;
  const settings = state();
  draw(canvas, img, settings, layout);
  $('dims').textContent =
    canvas.width + ' × ' + canvas.height + ' px' + (mode === 2 ? '   /   6 s' : '');
  $('status').textContent =
    mode === 0 ? tr('layouts')[layout] + '   /   0' + (layout + 1) : tr('modes')[mode];
  if (mode === 2 && !videoType()) $('status').textContent = tr('unavailable');
  if (!mode) {
    $('strip').replaceChildren(
      ...tr('layouts').map((text, i) => {
        const el = button(
          text,
          () => {
            layout = i;
            render();
          },
          i === layout ? 'active' : '',
        );
        el.setAttribute('aria-pressed', i === layout);
        const preview = document.createElement('canvas');
        draw(preview, img, settings, i, 0, 180);
        el.prepend(preview);
        return el;
      }),
    );
  }
}
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  $('play').textContent = tr('play');
}
function controls() {
  stop();
  choices('swatches', tr('colors'), color, (i) => {
    color = i;
    controls();
  });
  $('paletteName').textContent = tr('colors')[color];
  choices('ratios', ['1:1', '4:5', '9:16'], ratio, (i) => {
    ratio = i;
    controls();
  });
  choices(
    'modes',
    tr('modes'),
    mode,
    (i) => {
      mode = i;
      controls();
    },
    ['picture', 'detail', 'video'],
  );
  $('ratioBox').hidden = mode === 1;
  $('strip').hidden = $('zip').hidden = mode !== 0;
  $('play').hidden = mode !== 2;
  const type = videoType();
  $('export').disabled = $('save').disabled = mode === 2 && !type;
  $('exportLabel').textContent =
    mode === 2
      ? type
        ? tr('video') + ' ' + (type.includes('mp4') ? 'MP4' : 'WebM')
        : tr('video')
      : tr('still');
  render();
}
function translate() {
  document.documentElement.lang = lang ? 'zh-CN' : 'en';
  $('lang').textContent = lang ? 'EN' : '中文';
  document.querySelectorAll('[data-i]').forEach((el) => (el.textContent = tr(el.dataset.i)));
  controls();
  showAssets();
}
$('lang').onclick = () => {
  const previous = tr('example');
  lang = 1 - lang;
  try {
    setLocal('lang', lang);
  } catch {}
  fields.forEach((key, i) => {
    if ($(key).value === previous[i]) $(key).value = tr('example')[i];
  });
  translate();
};
fields.forEach(
  (key) =>
    ($(key).oninput = () => {
      stop();
      render();
    }),
);
$('play').onclick = () => {
  if (playing) {
    stop();
    render();
    return;
  }
  playing = true;
  $('play').textContent = tr('pause');
  const start = performance.now(),
    settings = state();
  function tick() {
    draw(canvas, img, settings, layout, performance.now() - start);
    frame = requestAnimationFrame(tick);
  }
  tick();
};
let ticket = 0;
async function source(file, name = 'speaker.webp') {
  const id = ++ticket;
  if (
    file &&
    (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 12 * 1024 ** 2)
  ) {
    toast(tr('invalid'));
    return false;
  }
  if (file) {
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const signature = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    const valid = {
      'image/png': /^89504e470d0a1a0a/,
      'image/jpeg': /^ffd8ff/,
      'image/webp': /^52494646.{8}57454250/,
    };
    if (!valid[file.type].test(signature)) {
      toast(tr('invalid'));
      return false;
    }
  }
  const url = file ? URL.createObjectURL(file) : '/speaker.webp';
  const next = new Image();
  next.src = url;
  try {
    await next.decode();
    if (id !== ticket || next.width * next.height > 32000000) throw Error();
    const test = document.createElement('canvas');
    test.width = test.height = 8;
    const ctx = test.getContext('2d');
    ctx.drawImage(next, 0, 0, 8, 8);
    cutout = ctx.getImageData(0, 0, 8, 8).data[3] < 40;
  } catch {
    if (file) URL.revokeObjectURL(url);
    if (id === ticket) toast(tr('invalid'));
    return false;
  }
  if (sourceURL) URL.revokeObjectURL(sourceURL);
  original = file;
  sourceURL = file ? url : null;
  img = next;
  $('thumb').src = url;
  $('filename').textContent = name;
  $('size').textContent = img.width + ' × ' + img.height + ' px';
  stop();
  render();
  return true;
}
$('source').onclick = () => $('upload').click();
$('upload').onchange = (e) => {
  const file = e.target.files[0];
  if (file) source(file, file.name);
  e.target.value = '';
};
$('source').ondragover = (e) => {
  e.preventDefault();
  $('source').classList.add('over');
};
$('source').ondragleave = () => $('source').classList.remove('over');
$('source').ondrop = (e) => {
  e.preventDefault();
  $('source').classList.remove('over');
  const file = e.dataTransfer.files[0];
  if (file) source(file, file.name);
};
async function reset() {
  fields.forEach((key, i) => ($(key).value = tr('example')[i]));
  mode = color = layout = ratio = 0;
  $('advanced').open = false;
  controls();
  await source();
}
$('reset').onclick = reset;

function page(shelf) {
  stop();
  $('work').hidden = shelf;
  $('shelf').hidden = !shelf;
  $('studio').classList.toggle('active', !shelf);
  $('assets').classList.toggle('active', shelf);
  showAssets();
  if (!shelf) render();
  window.scrollTo(0, 0);
}
function showAssets() {
  urls.forEach((url) => URL.revokeObjectURL(url));
  urls = [];
  $('count').textContent = assets.length;
  $('grid').replaceChildren();
  if ($('shelf').hidden) return;
  if (!assets.length) $('grid').textContent = tr('empty');
  for (const { id, blob, name } of assets) {
    const video = blob.type.startsWith('video/');
    const media = document.createElement(video ? 'video' : 'img');
    media.src = URL.createObjectURL(blob);
    urls.push(media.src);
    if (video) media.controls = true;
    const item = document.createElement('figure'),
      caption = document.createElement('figcaption');
    caption.textContent = name;
    const actions = document.createElement('div');
    actions.className = 'row';
    if (!video)
      actions.append(
        button(
          tr('use'),
          async () => {
            if (await source(blob, name)) page(false);
          },
          'link',
        ),
      );
    actions.append(
      button(tr('download'), () => download(blob, name), 'link'),
      button(
        tr('remove'),
        async () => {
          if (!confirm(tr('confirm'))) return;
          try {
            await library('delete', id);
            await refresh();
          } catch {
            toast(tr('blocked'));
          }
        },
        'link',
      ),
    );
    item.append(media, caption, actions);
    $('grid').append(item);
  }
}
async function refresh() {
  assets = (await library('all')).reverse();
  showAssets();
}
async function save(blob, name) {
  try {
    await library('save', null, { blob, name });
    await refresh();
    toast(tr('saved'));
    return true;
  } catch {
    download(blob, name);
    toast(tr('full'));
    return false;
  }
}
$('storeSource').onclick = async () => {
  if (!img) return;
  try {
    const blob = original || (await (await fetch('/speaker.webp')).blob());
    await save(blob, filename(blob, 'original'));
  } catch {
    toast(tr('blocked'));
  }
};
$('assets').onclick = () => page(true);
$('back').onclick = $('studio').onclick = () => page(false);
function filename(blob, label) {
  const ext = blob.type.split('/')[1];
  return 'tide-' + label + '-' + Date.now() + '.' + ext;
}
async function output(action) {
  if (!img) return;
  stop();
  document.querySelector('main').inert = true;
  document.querySelector('header').inert = true;
  const settings = state();
  $('status').textContent = tr('rendering');
  try {
    let blob;
    if (action === 'zip') {
      const art = document.createElement('canvas'),
        files = [];
      for (let i = 0; i < 4; i++) {
        draw(art, img, settings, i);
        files.push(await png(art));
      }
      blob = await zipSet(files);
    } else if (mode === 2) {
      blob = await record(canvas, (time) => {
        $('status').textContent = tr('rendering') + ' ' + Math.floor(time / 60) + '%';
        draw(canvas, img, settings, layout, time);
      });
    } else {
      render();
      blob = await png(canvas);
    }
    const name = filename(
      blob,
      action === 'zip' ? 'set' : ['shot' + (layout + 1), 'detail', 'clip'][mode],
    );
    if (action === 'save') await save(blob, name);
    else download(blob, name);
  } catch {
    toast(tr('error'));
  } finally {
    document.querySelector('main').inert = false;
    document.querySelector('header').inert = false;
    render();
  }
}
for (const id of ['zip', 'save', 'export']) $(id).onclick = () => output(id);

let presets = getLocal('prompts', [[], []]);
function promptOptions(selected = 0) {
  $('promptList').replaceChildren(
    ...[tr('default'), ...presets[kind]].map((text, i) => new Option(text.slice(0, 48), String(i))),
  );
  $('promptList').selectedIndex = selected;
  $('prompt').value = selected ? presets[kind][selected - 1] : tr('presets')[kind];
  $('forget').disabled = !selected;
  $('consent').checked = false;
  $('message').textContent = '';
  check();
}
function check() {
  $('generate').disabled = !enabled || !$('consent').checked || !$('prompt').value.trim();
  $('remember').disabled = !$('prompt').value.trim();
}
function switchKind(i) {
  kind = i;
  choices('kinds', tr('kinds'), kind, switchKind);
  $('provider').textContent =
    'fal.ai   /   ' +
    (kind ? 'Wan 2.2 · 720p' : 'FLUX.1 Kontext Pro') +
    '   /   ' +
    $('filename').textContent;
  $('info').textContent = tr(enabled ? 'online' : 'offline');
  $('consentArea').hidden = !enabled;
  promptOptions();
}
$('promptList').onchange = (e) => promptOptions(e.target.selectedIndex);
$('consent').onchange = check;
$('prompt').oninput = () => {
  $('consent').checked = false;
  check();
};
function updatePresets(next, selected) {
  const all = presets.slice();
  all[kind] = next;
  try {
    setLocal('prompts', all);
    presets = all;
    promptOptions(selected);
    $('message').textContent = selected ? tr('remembered') : '';
  } catch {
    $('message').textContent = tr('blocked');
  }
}
$('remember').onclick = () => {
  const text = $('prompt').value.trim();
  if (text) updatePresets([text, ...presets[kind].filter((p) => p !== text)], 1);
};
$('forget').onclick = () =>
  updatePresets(
    presets[kind].filter((_, i) => i + 1 !== $('promptList').selectedIndex),
    0,
  );
$('aiOpen').onclick = () => {
  if (!img) return;
  stop();
  switchKind(kind);
  $('modal').showModal();
};
$('close').onclick = () => $('modal').close();
function resized() {
  const c = document.createElement('canvas');
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  c.width = Math.max(1, Math.round(img.width * scale));
  c.height = Math.max(1, Math.round(img.height * scale));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', 0.95);
}
$('generate').onclick = async () => {
  if (!enabled || !$('consent').checked || !$('prompt').value.trim()) return;
  const modal = $('modal');
  modal.inert = true;
  modal.oncancel = (e) => e.preventDefault();
  $('message').textContent = tr('busy');
  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Tide-Action': 'generate' },
      body: JSON.stringify({
        kind: kind ? 'video' : 'image',
        image: resized(),
        prompt: $('prompt').value,
      }),
    });
    if (!res.ok) throw Error();
    const blob = await res.blob();
    modal.close();
    if (await save(blob, filename(blob, 'ai'))) page(true);
  } catch {
    $('message').textContent = tr('failed');
  } finally {
    modal.inert = false;
    modal.oncancel = null;
    $('consent').checked = false;
    check();
  }
};

translate();
await reset();
refresh().catch(() => toast(tr('blocked')));
try {
  enabled = (await (await fetch('/api/config')).json()).ai;
} catch {
  enabled = false;
}
