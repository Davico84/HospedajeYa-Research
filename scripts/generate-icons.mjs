// Genera los iconos PNG de la PWA sin dependencias externas (solo zlib de Node).
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');

const BG = [11, 87, 82];
const WHITE = [255, 255, 255];
const YELLOW = [245, 180, 0];
const MINT = [154, 216, 207];

// Rectángulo con esquinas redondeadas en la grilla de 64 (igual que public/favicon.svg).
const rect = (gx, gy, x, y, w, h, r) => {
  if (gx < x || gx > x + w || gy < y || gy > y + h) return false;
  const cx = Math.min(Math.max(gx, x + r), x + w - r);
  const cy = Math.min(Math.max(gy, y + r), y + h - r);
  return (gx - cx) ** 2 + (gy - cy) ** 2 <= r * r;
};

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};

/** size: px; maskable: fondo a sangre y dibujo dentro de la zona segura (80%). */
function render(size, { maskable = false, rounded = true } = {}) {
  const px = Buffer.alloc(size * size * 4);
  const s = size / 64; // diseño en una grilla de 64
  const scale = maskable ? 0.7 : 1;
  const off = (64 - 64 * scale) / 2;
  const radius = 14 * s;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // coordenadas en la grilla de diseño (aplicando zona segura para maskable)
      const gx = ((x + 0.5) / s - off) / scale;
      const gy = ((y + 0.5) / s - off) / scale;
      let color = null;

      if (maskable || !rounded) color = BG;
      else {
        const cx = Math.min(Math.max(x + 0.5, radius), size - radius);
        const cy = Math.min(Math.max(y + 0.5, radius), size - radius);
        if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= radius ** 2) color = BG;
      }
      if (!color) continue;

      // cama: cabecera, colchón y pata; almohada amarilla y frazada menta
      if (rect(gx, gy, 12, 20, 5, 30, 1.5) || rect(gx, gy, 12, 38, 40, 7, 1.5) || rect(gx, gy, 47, 38, 5, 12, 1.5)) color = WHITE;
      if (rect(gx, gy, 19, 30, 10, 7, 3)) color = YELLOW;
      if (rect(gx, gy, 30, 31, 22, 6, 2)) color = MINT;

      const i = (y * size + x) * 4;
      px[i] = color[0];
      px[i + 1] = color[1];
      px[i + 2] = color[2];
      px[i + 3] = 255;
    }
  }

  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

writeFileSync(join(out, 'pwa-192x192.png'), render(192));
writeFileSync(join(out, 'pwa-512x512.png'), render(512));
writeFileSync(join(out, 'maskable-512x512.png'), render(512, { maskable: true }));
writeFileSync(join(out, 'apple-touch-icon.png'), render(180, { rounded: false }));
console.log('Iconos generados en public/');
