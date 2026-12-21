// Only this module contacts the configured inference provider.
const models = {
  image: 'fal-ai/flux-pro/kontext',
  video: 'fal-ai/wan/v2.2-a14b/image-to-video',
};

export async function limitedBytes(stream, max) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.byteLength;
    if (size > max) throw new RangeError('size');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export function validateJob(job) {
  if (
    !job ||
    !Object.hasOwn(models, job.kind) ||
    typeof job.kind !== 'string' ||
    typeof job.prompt !== 'string' ||
    !job.prompt.trim() ||
    job.prompt.length > 1200 ||
    typeof job.image !== 'string' ||
    !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(job.image)
  ) {
    throw new Error('input');
  }
  const head = Buffer.from(job.image.split(',')[1].slice(0, 32), 'base64');
  if (imageType(head) !== job.image.slice(5, job.image.indexOf(';'))) throw new Error('format');
}

function imageType(bytes) {
  if (bytes.toString('hex', 0, 8) === '89504e470d0a1a0a') return 'image/png';
  if (bytes.toString('hex', 0, 3) === 'ffd8ff') return 'image/jpeg';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP')
    return 'image/webp';
}

// Synchronous calls are deliberately single-shot. Retrying may bill the user twice.
export async function generate(job, key, request = fetch) {
  validateJob(job);
  if (!key) throw new Error('disabled');
  const video = job.kind === 'video';
  const signal = AbortSignal.timeout(600_000);
  const result = await request('https://fal.run/' + models[job.kind], {
    method: 'POST',
    redirect: 'error',
    signal,
    headers: { Authorization: 'Key ' + key, 'Content-Type': 'application/json', 'X-Fal-Store-IO': '0' },
    body: JSON.stringify({
      prompt: job.prompt.trim(),
      image_url: job.image,
      ...(video
        ? {
            resolution: '720p',
            num_frames: 81,
            aspect_ratio: 'auto',
            enable_safety_checker: true,
            enable_output_safety_checker: true,
          }
        : { num_images: 1, output_format: 'png' }),
    }),
  });
  if (!result.ok) throw new Error('inference');
  const data = JSON.parse((await limitedBytes(result.body, 512 * 1024)).toString());
  const url = new URL(video ? data.video.url : data.images[0].url);
  if (
    url.protocol !== 'https:' ||
    url.port ||
    url.username ||
    url.password ||
    !/^(?:[a-z0-9-]+\.)*fal\.media$/.test(url.hostname)
  )
    throw new Error('host');
  // No provider credentials on media requests.
  const media = await request(url, { redirect: 'error', signal });
  if (!media.ok) throw new Error('download');
  const bytes = await limitedBytes(media.body, (video ? 80 : 16) * 1024 ** 2);
  const mime = video
    ? bytes.toString('ascii', 4, 8) === 'ftyp'
      ? 'video/mp4'
      : null
    : imageType(bytes);
  if (!mime) throw new Error('format');
  return { bytes, mime };
}
