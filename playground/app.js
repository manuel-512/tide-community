import { draw, record, png, videoType, duration } from './studio.js';
import { download, zipSet } from './library.js';

const $ = (id) => document.getElementById(id);
const icons = {
  up: 'M12 20V4M5 11L12 4 19 11',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12H22 M12 2C6 7 6 17 12 22C18 17 18 7 12 2',
  github:
    'M12 .8a11.45 11.45 0 0 0-3.62 22.31c.57.1.78-.25.78-.55v-2.14c-3.19.69-3.86-1.35-3.86-1.35-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.68 1.25 3.33.96.1-.74.4-1.25.73-1.54-2.55-.29-5.23-1.27-5.23-5.66 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.15 1.17 1.83-.51 3.87-.51 5.74 0 2.19-1.48 3.15-1.17 3.15-1.17.62 1.58.23 2.75.11 3.04.73.8 1.18 1.83 1.18 3.08 0 4.4-2.69 5.37-5.25 5.66.41.36.78 1.06.78 2.14v3.12c0 .31.2.65.79.55A11.45 11.45 0 0 0 12 .8Z',
  spark: 'M10 3Q11 11 19 12Q11 13 10 21Q9 13 1 12Q9 11 10 3Z M19 1V7M16 4H22',
  diagonal: 'M5 19L19 5M5 5H19V19',
  reset: 'M4 11a8 8 0 1 1 2 7M4 5V11H10',
  upload: 'M12 16V3M7 8L12 3 17 8M3 15V19Q3 21 5 21H19Q21 21 21 19V15',
  down: 'M6 9L12 15 18 9',
  lock: 'M6 10H18Q20 10 20 12V20Q20 22 18 22H6Q4 22 4 20V12Q4 10 6 10 M7 10V7A5 5 0 0 1 17 7V10 M12 15V17',
  tune: 'M2 7H5M9 7H22M2 17H15M19 17H22 M9 7a2 2 0 1 0-4 0 2 2 0 1 0 4 0 M19 17a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
  pack: 'M2 7L12 2 22 7 12 12ZM2 12L12 17 22 12M2 17L12 22 22 17',
  download: 'M12 3V15M7 10L12 15 17 10M3 15V19Q3 21 5 21H19Q21 21 21 19V15',
  left: 'M15 6L9 12 15 18',
  right: 'M9 6L15 12 9 18',
  expand: 'M8 3H3V8M16 3H21V8M21 16V21H16M8 21H3V16',
  close: 'M6 6L18 18M6 18L18 6',
  check: 'M4 12L9 17 20 6',
  star: 'M12 2L15.1 8.5 22 9.5 17 14.4 18.2 21.5 12 18 5.8 21.5 7 14.4 2 9.5 8.9 8.5Z',
  image: 'M3 4H21V20H3ZM3 17L10 10 15 15 18 12 21 15M15 8H16',
  detail: 'M5 2H19V22H5ZM9 7H15M9 11H15M9 15H12',
  film: 'M3 5H16V19H3ZM16 10L22 6V18L16 14',
  play: 'M6 3L21 12 6 21Z',
  pause: 'M6 4H10V20H6ZM14 4H18V20H14Z',
};
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', icons[name]);
  svg.append(path);
  return svg;
}
document.querySelectorAll('[data-i]').forEach((el) => el.append(icon(el.dataset.i)));
const words = {
  back: ['View result', '查看作品'],
  product: ['Product', '商品设置'],
  reset: ['Reset', '重置'],
  upload: ['Upload or drop an image', '上传或拖入商品图'],
  cloud: ['TIDE Cloud', 'TIDE 云端版'],
  scenes: ['AI scenes in TIDE Cloud', '去云端版生成 AI 场景'],
  edit: ['Edit', '编辑'],
  zip: ['Download set', '下载套图'],
  save: ['Export', '导出'],
  preview: ['Preview', '大图预览'],
  name: ['Product name', '商品名称'],
  tagline: ['Tagline', '商品短句'],
  brand: ['Brand', '品牌'],
  detailA: ['Selling point 1', '卖点一'],
  detailB: ['Selling point 2', '卖点二'],
  more: ['Brand & selling points', '品牌与卖点'],
  palette: ['Color palette', '主题配色'],
  ratio: ['Aspect ratio', '画面比例'],
  local: ['Your images stay in this browser', '图片仅在当前浏览器中处理'],
  drop: ['Drop your product photo here', '松开替换商品图'],
  modes: [
    ['Image set', 'Detail page', 'Video'],
    ['商品套图', '详情长图', '短视频'],
  ],
  colors: [
    ['Cobalt', 'Tangerine', 'Jade', 'Iris', 'Sand', 'Graphite'],
    ['钴蓝', '橘橙', '青玉', '鸢尾', '柔沙', '石墨'],
  ],
  shots: [
    ['Hero', 'Feature', 'Close-up', 'Poster'],
    ['主视觉', '卖点图', '特写', '海报'],
  ],
  done: ['Download started', '已开始下载'],
  invalid: [
    'Choose PNG, JPEG or WebP up to 12 MiB and 32 megapixels.',
    '请选择 12 MiB 和 3200 万像素以内的 PNG、JPEG 或 WebP。',
  ],
  unsupported: [
    'Try a desktop browser for video export.',
    '当前浏览器不支持视频导出，请用新版桌面浏览器。',
  ],
  error: ['Export failed. Keep this tab visible and try again.', '导出失败，请保持页面在前台后重试。'],
  busy: ['Exporting · keep this tab visible', '导出中 · 请保持当前页面在前台'],
  play: ['Play', '播放'],
  pause: ['Pause', '暂停'],
  previous: ['Previous image', '上一张'],
  next: ['Next image', '下一张'],
  custom: ['Your product', '你的商品'],
  blank: ['Add a tagline', '填写一句商品短句'],
};
const samples = [
  {
    img: 'speaker',
    color: 0,
    name: 'Pocket Sound',
    en: ['Small size. Big sound.', 'Take it anywhere.', 'Feel every beat.'],
    zh: ['小巧随身，声场不小。', '随身携带，随处听。', '感受每一拍。'],
  },
  {
    img: 'camera',
    color: 5,
    name: 'Frame 35',
    en: ['Everyday moments, in focus.', 'Keep it close.', 'Find your angle.'],
    zh: ['定格日常的光影。', '随手记录。', '找到你的视角。'],
  },
  {
    img: 'bottle',
    color: 2,
    name: 'Botanica',
    en: ['A quiet walk through the woods.', 'Soft green notes.', 'A whisper of cedar.'],
    zh: ['漫步林间，清香相随。', '轻盈绿意。', '雪松尾调。'],
  },
];
let lang = navigator.language.startsWith('zh') ? 1 : 0;
const t = (k) => words[k][lang];
const fields = ['name', 'tagline', 'brand', 'detailA', 'detailB'];
let sample = 0,
  mode = 0,
  ratio = 0,
  color = 0,
  index = 0,
  cutout = true,
  image,
  fileName = '',
  sourceBlob,
  version = 0;
let playing = false,
  animation,
  time = 0,
  exporting = false,
  hideTimer;
const view = $('view');
const settings = () => ({
  mode,
  ratio,
  color,
  cutout,
  ...Object.fromEntries(fields.map((key) => [key, $(key).value.trim()])),
  detailA: $('detailA').value.trim() || $('tagline').value.trim(),
  detailB: $('detailB').value.trim() || $('name').value.trim(),
});
function banner(text, success = false) {
  clearTimeout(hideTimer);
  $('notice').textContent = text;
  $('after').hidden = !success;
  $('toast').classList.toggle('error', !success);
  $('toast').hidden = false;
  hideTimer = setTimeout(() => ($('toast').hidden = true), success ? 7000 : 4100);
}
$('hide').onclick = () => ($('toast').hidden = true);
function choices(id, labels, active, select, decorate) {
  const focused = $(id).contains(document.activeElement);
  const buttons = labels.map((text, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', text);
    b.classList.toggle('on', i === active);
    b.setAttribute('aria-pressed', i === active);
    b.title = text;
    b.textContent = text;
    decorate?.(b, i);
    b.onclick = () => select(i);
    return b;
  });
  $(id).replaceChildren(...buttons);
  if (focused) buttons[active]?.focus({ preventScroll: true });
}
function controls() {
  choices(
    'modes',
    t('modes'),
    mode,
    (i) => {
      mode = i;
      update();
    },
    (b, i) => b.prepend(icon(['image', 'detail', 'film'][i])),
  );
  choices(
    'samples',
    samples.map((s) => s.name),
    sample,
    (i) => loadSample(i),
    (b, i) => {
      const thumb = new Image();
      thumb.src = './' + samples[i].img + '.webp';
      thumb.alt = '';
      b.replaceChildren(thumb);
    },
  );
  choices(
    'ratios',
    ['1:1', '4:5', '9:16'],
    ratio,
    (i) => {
      ratio = i;
      update();
    },
    (b) => b.prepend(document.createElement('i')),
  );
  choices(
    'swatches',
    t('colors'),
    color,
    (i) => {
      color = i;
      update();
    },
    (b) => b.replaceChildren(),
  );
  $('colorName').textContent = t('colors')[color];
  $('shape').hidden = mode === 1;
  $('strip').hidden = $('zip').hidden = mode !== 0;
  $('previous').hidden = $('next').hidden = mode !== 0;
  $('timeline').hidden = mode !== 2;
  const format = mode !== 2 ? 'PNG' : videoType()?.includes('mp4') ? 'MP4' : videoType() ? 'WebM' : '';
  $('format').textContent = t('save') + ' ' + format;
  $('upload').classList.toggle('custom', sample < 0);
  $('upload').querySelector('span').textContent = fileName || t('upload');
  $('upload').title = fileName || t('upload');
}
function timeline() {
  $('seek').value = time;
  $('elapsed').textContent = '0:0' + Math.floor(time / 1000) + ' / 0:06';
}
function playLabel() {
  $('play').replaceChildren(icon(playing ? 'pause' : 'play'));
  $('play').setAttribute('aria-label', t(playing ? 'pause' : 'play'));
}
function stop(reset = false) {
  playing = false;
  cancelAnimationFrame(animation);
  playLabel();
  if (reset) time = 0;
}
function render() {
  if (!image) return;
  const s = settings();
  draw(view, image, s, index, time);
  const mini = $('mini');
  mini.width = 112;
  mini.height = (112 * view.height) / view.width;
  mini.getContext('2d').drawImage(view, 0, 0, mini.width, mini.height);
  $('return').querySelector('strong').textContent = s.name || t('product');
  $('dimensions').textContent = view.width + ' × ' + view.height + ' px' + (mode === 2 ? ' · 6 s' : '');
  $('current').textContent = mode ? t('modes')[mode] : '0' + (index + 1) + ' / 04';
  view.setAttribute('aria-label', s.name + ' · ' + (mode ? t('modes')[mode] : t('shots')[index]));
  if (mode === 0)
    choices('strip', t('shots'), index, selectShot, (b, i) => {
      const c = document.createElement('canvas');
      draw(c, image, s, i, 0, 215);
      b.prepend(c);
    });
  timeline();
}
function update() {
  stop(true);
  controls();
  render();
}
function selectShot(i) {
  index = (i + 4) % 4;
  render();
  if (view.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    view.animate(
      [
        { opacity: 0.42, transform: 'scale(.989)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 205 },
    );
}
$('previous').onclick = () => selectShot(index - 1);
$('next').onclick = () => selectShot(index + 1);
function translate() {
  document.documentElement.lang = lang ? 'zh-CN' : 'en';
  $('lang').querySelector('span').textContent = lang ? 'EN' : '中文';
  document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
  document
    .querySelectorAll('[data-ref]')
    .forEach(
      (el) =>
        (el.href =
          'https://video-studio.qichucloud.cn/?utm_source=github&utm_medium=referral&utm_campaign=ce_launch&utm_content=playground_' +
          el.dataset.ref +
          (lang ? '_zh' : '_en')),
    );
  for (const key of ['previous', 'next']) $(key).setAttribute('aria-label', t(key));
  $('tagline').placeholder = t('blank');
  $('toast').hidden = true;
  update();
}
function defaults(i, locale) {
  if (i < 0) return [words.custom[locale], '', '', '', ''];
  const demo = samples[i],
    [tag, a, b] = locale ? demo.zh : demo.en;
  return [demo.name, tag, 'TIDE.', a, b];
}
$('lang').onclick = () => {
  const before = defaults(sample, lang);
  lang = 1 - lang;
  const after = defaults(sample, lang);
  fields.forEach((key, i) => {
    if ($(key).value === before[i]) $(key).value = after[i];
  });
  translate();
};
for (const field of fields)
  $(field).oninput = () => {
    stop(true);
    render();
  };
async function loadSample(i, file) {
  if (exporting) return;
  const seq = ++version;
  let blob;
  try {
    if (file) {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 12 * 1024 ** 2)
        throw Error();
      const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      const sig = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      if (!/^(89504e470d0a1a0a|ffd8ff|52494646.{8}57454250)/.test(sig)) throw Error();
      blob = URL.createObjectURL(file);
    }
    const img = new Image();
    img.src = blob || './' + samples[i].img + '.webp';
    await img.decode();
    if (seq !== version || exporting) {
      if (blob) URL.revokeObjectURL(blob);
      return;
    }
    if (!img.width || img.width * img.height > 32e6) throw Error();
    const c = document.createElement('canvas');
    c.width = c.height = 12;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 12, 12);
    cutout = ctx.getImageData(0, 0, 12, 12).data[3] < 40;
    if (sourceBlob) URL.revokeObjectURL(sourceBlob);
    sourceBlob = blob;
    fileName = file?.name || '';
    image = img;
    sample = i;
    index = 0;
    if (!file) color = samples[i].color;
    const values = defaults(i, lang);
    if (file)
      values[0] =
        file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .slice(0, 46) || t('custom');
    fields.forEach((key, j) => ($(key).value = values[j]));
    $('loading').hidden = true;
    update();
  } catch {
    if (blob) URL.revokeObjectURL(blob);
    if (seq === version) banner(t('invalid'));
  }
}
function upload(file) {
  if (file) loadSample(-1, file);
}
$('upload').onclick = () => $('file').click();
$('file').onchange = (e) => {
  upload(e.target.files[0]);
  e.target.value = '';
};
$('reset').onclick = () => {
  mode = ratio = 0;
  $('more').open = false;
  loadSample(0);
};
document.addEventListener('dragover', (e) => {
  e.preventDefault();
  if (!exporting && e.dataTransfer.types.includes('Files')) $('drop').hidden = false;
});
document.addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) $('drop').hidden = true;
});
document.addEventListener('drop', (e) => {
  e.preventDefault();
  $('drop').hidden = true;
  upload(e.dataTransfer.files[0]);
});
document.addEventListener('paste', (e) => {
  if (e.clipboardData.files.length) upload(e.clipboardData.files[0]);
});

$('play').onclick = () => {
  if (playing) {
    stop();
    return;
  }
  if (!image) return;
  playing = true;
  playLabel();
  const s = settings(),
    start = performance.now() - time;
  function tick() {
    time = (performance.now() - start) % duration;
    draw(view, image, s, index, time);
    const mini = $('mini');
    mini.width = 112;
    mini.height = (112 * view.height) / view.width;
    mini.getContext('2d').drawImage(view, 0, 0, mini.width, mini.height);
    $('return').querySelector('strong').textContent = s.name || t('product');
    timeline();
    animation = requestAnimationFrame(tick);
  }
  tick();
};
$('seek').oninput = (e) => {
  stop();
  time = Number(e.target.value);
  render();
};
const scrollToPanel = (id) =>
  $(id).scrollIntoView({
    block: 'start',
    behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
  });
$('change').onclick = () => scrollToPanel('inspector');
$('return').onclick = () => scrollToPanel('studio');
new IntersectionObserver(
  ([entry]) => {
    $('return').hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
  },
  { threshold: 0.2 },
).observe(view);
$('full').onclick = () => {
  stop();
  const zoom = $('zoom');
  zoom.width = view.width;
  zoom.height = view.height;
  zoom.getContext('2d').drawImage(view, 0, 0);
  zoom.classList.toggle('long', mode === 1);
  $('viewer').showModal();
  $('viewer').scrollTop = 0;
};
$('dismiss').onclick = () => $('viewer').close();
$('viewer').onclick = (e) => {
  if (e.target === $('viewer')) $('viewer').close();
};
document.addEventListener('keydown', (e) => {
  if (
    exporting ||
    mode ||
    $('viewer').open ||
    e.target.tagName === 'INPUT' ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey
  )
    return;
  if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
    e.preventDefault();
    selectShot(index + (e.key === 'ArrowLeft' ? -1 : 1));
  }
});
async function output(set) {
  if (exporting || !image) return;
  if (mode === 2 && !videoType()) {
    banner(t('unsupported'));
    return;
  }
  stop();
  exporting = true;
  const s = settings(),
    art = document.createElement('canvas');
  $('toast').hidden = true;
  const main = document.querySelector('main'),
    header = document.querySelector('header');
  main.inert = header.inert = true;
  const progress = $('progress'),
    label = progress.querySelector('span');
  progress.hidden = false;
  label.textContent = t('busy');
  try {
    let blob;
    if (set) {
      const files = [];
      for (let i = 0; i < 4; i++) {
        draw(art, image, s, i);
        files.push(await png(art));
        label.textContent = t('busy') + ' ' + (i + 1) + '/4';
      }
      blob = await zipSet(files);
    } else if (mode === 2) {
      blob = await record(view, (ms) => {
        draw(view, image, s, index, ms);
        time = ms;
        timeline();
        label.textContent = t('busy') + ' ' + Math.floor((ms / duration) * 100) + '%';
      });
    } else blob = await png(view);
    const name = set ? 'set' : ['shot-' + (index + 1), 'detail', 'video'][mode];
    download(blob, 'tide-' + name + '.' + blob.type.split('/')[1]);
    banner(t('done'), true);
  } catch {
    banner(t('error'));
  } finally {
    main.inert = header.inert = false;
    progress.hidden = true;
    exporting = false;
    time = 0;
    render();
  }
}
$('zip').onclick = () => output(true);
$('export').onclick = () => output(false);
translate();
await loadSample(0);
