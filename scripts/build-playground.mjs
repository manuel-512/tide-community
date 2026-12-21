// Deploy only the static editor and its explicitly selected artwork and helpers.
import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
if (!process.argv[2]) throw Error('Specify an output directory');
const out = resolve(process.argv[2]);
await mkdir(out);
const assets = {
  playground: ['index.html', 'style.css', 'app.js', 'camera.webp', 'bottle.webp'],
  web: ['speaker.webp', 'wave.svg', 'studio.js', 'library.js'],
};
for (const [folder, files] of Object.entries(assets)) {
  for (const file of files)
    await copyFile(new URL('../' + folder + '/' + file, import.meta.url), join(out, file));
}
await copyFile(new URL('../docs/social-preview.jpg', import.meta.url), join(out, 'preview.jpg'));
await writeFile(join(out, '.nojekyll'), '');
