// All layouts use a 1080-unit artboard, including thumbnails and motion frames.
const palettes = [
  ['#1430ce', '#4266ff', '#a2d6ff', '#e8edff'],
  ['#952508', '#ef5426', '#ffcc82', '#fff1e4'],
  ['#005246', '#089f85', '#c2ffd7', '#e9fff5'],
  ['#5423aa', '#9765ef', '#ffc5fd', '#f1eaff'],
  ['#624529', '#b3916c', '#fff0ca', '#fff8e9'],
  ['#080b11', '#333b4b', '#acb3c5', '#eceef1'],
];
export const heights = [1080, 1350, 1920];
export const duration = 6000;

function panel(ctx, img, state, layout, h, t = null) {
  const [dark, mid, light, pale] = palettes[state.color];
  const { brand, name, tagline, detailA, detailB } = state;
  const white = '#fff',
    ink = '#12141c';
  const animated = t !== null;
  const glide = animated ? 1 - (1 - t) ** 4 : 1;
  const zoom = animated ? (state.cutout ? 1.12 : 1) - 0.12 * glide + 0.06 * t : 1;
  function fill(color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1080, h);
  }
  function sky(a, b, c) {
    const g = ctx.createLinearGradient(0, 0, 780, h);
    g.addColorStop(0, a);
    g.addColorStop(0.54, b);
    g.addColorStop(1, c);
    fill(g);
  }
  function line(str, x, y, size, max, color = white, weight = 700, align = 'left') {
    ctx.save();
    ctx.translate(x, y + 30 * (1 - glide));
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.font = weight + ' ' + size + 'px Arial,"Microsoft YaHei",sans-serif';
    ctx.letterSpacing = -size * 0.035 + 'px';
    const scale = Math.min(1, max / Math.max(ctx.measureText(str).width, 1));
    ctx.scale(scale, scale);
    ctx.fillText(str, 0, 0);
    ctx.restore();
  }
  function rings(x, y, r, stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.arc(x, y, r + i * 12 + i * i * 0.94 + (t || 0) * 60, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }
  function header(color) {
    line(brand, 68, 98, 49, 790, color, 900);
    ctx.fillStyle = color;
    for (let i = 0; i < 13; i++) {
      const length = 9 + 32 * (0.5 + 0.5 * Math.sin(i * 0.85 + (t || 0) * 10));
      ctx.fillRect(884 + 10 * i, 80 - length * 0.5, 5, length);
    }
  }
  function product(x, y, box, rotation = 0, shadow = true) {
    const factor = (box * zoom) / Math.max(img.width, img.height);
    const w = img.width * factor,
      height = img.height * factor;
    if (shadow) {
      ctx.save();
      ctx.translate(x, y + height * 0.434);
      ctx.scale(w * 0.48, height * 0.098);
      const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      shade.addColorStop(0, '#09052266');
      shade.addColorStop(1, '#09052200');
      ctx.fillStyle = shade;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(
      x,
      y - (state.cutout ? 45 : 0) * (1 - glide) - (animated ? Math.sin(t * Math.PI) * 14 : 0),
    );
    ctx.rotate(
      (state.cutout || !shadow ? rotation : 0) + (animated && state.cutout ? 0.06 * (1 - glide) : 0),
    );
    ctx.beginPath();
    ctx.roundRect(-w / 2, -height / 2, w, height, box * 0.04);
    ctx.clip();
    ctx.drawImage(img, -w / 2, -height / 2, w, height);
    ctx.restore();
  }
  if (layout === 0) {
    sky(dark, mid, light);
    rings(904, h * 0.74, 200, '#ffffff35');
    header(white);
    const baseline = 247 + (h - 1080) * 0.13;
    line(name, 540, baseline, 146, 950, white, 900, 'center');
    line(tagline, 540, baseline + 59, 40, 935, white, 500, 'center');
    const start = baseline + 84;
    product(540, (h + start) * 0.5, Math.min(990, h - start - 8) * (state.cutout ? 1.13 : 1), -0.1);
  } else if (layout === 1) {
    sky(white, pale, pale);
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(540, h * 0.47, Math.min(h * 0.314, 510), 0, Math.PI * 2);
    ctx.fill();
    header(ink);
    product(540, h * 0.45, Math.min(975, h * 0.61) * (state.cutout ? 1.14 : 1), 0.08);
    line(detailA, 64, h - 136, 97, 951, ink);
    line(name, 68, h - 66, 41, 945, dark, 500);
  } else if (layout === 2) {
    sky('#07090f', '#15182a', dark);
    header(white);
    line(detailB, 62, 252, 104, 955);
    line(tagline, 68, 318, 41, 932, light, 500);
    const box = Math.max(1370, h * 0.96);
    const scaledHeight = Math.min(1, img.height / img.width) * box;
    product(615, 371 + (state.cutout ? box : scaledHeight) * 0.5, box, state.cutout ? -0.15 : 0, false);
  } else {
    fill(pale);
    ctx.fillStyle = mid;
    ctx.fillRect(0, h * 0.62, 1080, h * 0.38);
    rings(120, h * 0.94, 123, '#ffffff47');
    header(ink);
    line(name, 58, 265, 145, 957, dark, 900);
    line(tagline, 66, 332, 45, 936, ink, 500);
    product(546, (h + 346) * 0.5, Math.min(960, h - 376), 0.13);
  }
}

export function draw(canvas, img, state, layout = 0, time = 0, width = 1080) {
  const detail = state.mode === 1,
    moving = state.mode === 2;
  const h = detail ? 3240 : heights[state.ratio];
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== Math.round((width * h) / 1080)) canvas.height = Math.round((width * h) / 1080);
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.save();
  ctx.scale(width / 1080, canvas.height / h);
  ctx.imageSmoothingQuality = moving ? 'medium' : 'high';
  if (detail) {
    for (let i = 0; i < 3; i++) {
      panel(ctx, img, state, i, 1080);
      ctx.translate(0, 1080);
    }
  } else if (moving) {
    const beat = (time % duration) / 2000;
    const scene = Math.floor(beat),
      t = beat - scene;
    panel(ctx, img, state, [0, 2, 1][scene], h, t);
    if (t > 0.91) {
      ctx.fillStyle = palettes[state.color][1];
      ctx.fillRect(0, 0, 1080, h * ((t - 0.91) / 0.09) ** 2);
    }
  } else panel(ctx, img, state, layout, h);
  ctx.restore();
}

export function png(canvas) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(Error('PNG'))), 'image/png'),
  );
}

export function videoType() {
  return (
    globalThis.MediaRecorder &&
    HTMLCanvasElement.prototype.captureStream &&
    ['video/mp4;codecs=avc1.42002a', 'video/webm;codecs=vp9', 'video/webm'].find((type) =>
      MediaRecorder.isTypeSupported(type),
    )
  );
}

export async function record(canvas, render) {
  const mimeType = videoType();
  if (!mimeType) throw Error('video');
  render(0);
  const stream = canvas.captureStream(30);
  try {
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8000000 });
    return await new Promise((resolve, reject) => {
      const parts = [];
      let frame, timeout;
      function stop() {
        cancelAnimationFrame(frame);
        clearTimeout(timeout);
        if (recorder.state !== 'inactive') recorder.stop();
      }
      recorder.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      recorder.onerror = () => {
        reject(Error('record'));
        stop();
      };
      recorder.onstop = () =>
        parts.length
          ? resolve(new Blob(parts, { type: mimeType.split(';')[0] }))
          : reject(Error('empty'));
      recorder.start();
      const start = performance.now();
      timeout = setTimeout(() => {
        reject(Error('background'));
        stop();
      }, duration + 1500);
      function tick() {
        const time = performance.now() - start;
        if (time >= duration) {
          stop();
          return;
        }
        render(time);
        frame = requestAnimationFrame(tick);
      }
      tick();
    });
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
}
