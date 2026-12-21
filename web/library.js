// IndexedDB stores the rendered media in this browser profile only.
export function library(action, id, file) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('tide-community', 1);
    open.onupgradeneeded = () =>
      open.result.createObjectStore('assets', { autoIncrement: true, keyPath: 'id' });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('assets', action === 'all' ? 'readonly' : 'readwrite');
      const store = tx.objectStore('assets');
      const request =
        action === 'all' ? store.getAll() : action === 'save' ? store.add(file) : store.delete(id);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

export function download(blob, name) {
  const el = document.createElement('a');
  el.href = URL.createObjectURL(blob);
  el.download = name;
  el.click();
  setTimeout(() => URL.revokeObjectURL(el.href), 60000);
}

// ZIP store method. PNG files are already compressed. Names are generated ASCII.
const table = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let n = 0; n < 8; n++) i = (i >>> 1) ^ (i & 1 ? 0xedb88320 : 0);
  return i;
});
function fields(...values) {
  const bytes = [];
  for (const [number, width = 2] of values) {
    for (let i = 0; i < width; i++) bytes.push((number >>> (8 * i)) & 255);
  }
  return new Uint8Array(bytes);
}
export async function zipSet(files) {
  const contents = [],
    index = [];
  let offset = 0;
  for (const [i, file] of files.entries()) {
    const name = new TextEncoder().encode('tide-0' + (i + 1) + '.png');
    let crc = 0xffffffff;
    for (const b of new Uint8Array(await file.arrayBuffer())) crc = table[(crc ^ b) & 255] ^ (crc >>> 8);
    const info = fields(
      [20],
      [0],
      [0],
      [0],
      [33],
      [crc ^ 0xffffffff, 4],
      [file.size, 4],
      [file.size, 4],
      [name.length],
      [0],
    );
    const header = fields([0x04034b50, 4]);
    contents.push(header, info, name, file);
    index.push(fields([0x02014b50, 4], [20]), info, fields([0], [0], [0], [0, 4], [offset, 4]), name);
    offset += header.length + info.length + name.length + file.size;
  }
  const size = index.reduce((n, part) => n + part.length, 0);
  return new Blob(
    [
      ...contents,
      ...index,
      fields([0x06054b50, 4], [0], [0], [files.length], [files.length], [size, 4], [offset, 4], [0]),
    ],
    { type: 'application/zip' },
  );
}
