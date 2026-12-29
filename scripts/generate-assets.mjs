#!/usr/bin/env node
/**
 * Generates App Store-ready PNG assets with no third-party image libraries.
 * Icon is 1024×1024 RGB (no alpha). Splash icon is 1024×1024.
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets', 'images');
mkdirSync(outDir, { recursive: true });

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function encodePng(width, height, rgba, withAlpha) {
  const bpp = withAlpha ? 4 : 3;
  const raw = Buffer.alloc((width * bpp + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * bpp + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4;
      const di = rowStart + 1 + x * bpp;
      raw[di] = rgba[si];
      raw[di + 1] = rgba[si + 1];
      raw[di + 2] = rgba[si + 2];
      if (withAlpha) raw[di + 3] = rgba[si + 3];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = withAlpha ? 6 : 2;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  return png;
}

function setPx(buf, w, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= w) return;
  const h = buf.length / (w * 4);
  if (y >= h) return;
  const i = (Math.floor(y) * w + Math.floor(x)) * 4;
  buf[i] = r;
  buf[i + 1] = g;
  buf[i + 2] = b;
  buf[i + 3] = a;
}

function fill(buf, w, h, r, g, b) {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) setPx(buf, w, x, y, r, g, b, 255);
  }
}

function disc(buf, w, cx, cy, rad, r, g, b, a = 255) {
  const r2 = rad * rad;
  for (let y = Math.floor(cy - rad); y <= cy + rad; y++) {
    for (let x = Math.floor(cx - rad); x <= cx + rad; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) setPx(buf, w, x, y, r, g, b, a);
    }
  }
}

function line(buf, w, x0, y0, x1, y1, thickness, r, g, b) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const steps = Math.ceil(len);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    disc(buf, w, x0 + dx * t, y0 + dy * t, thickness / 2, r, g, b);
  }
}

function arrow(buf, w, x0, y0, x1, y1, thickness, r, g, b) {
  line(buf, w, x0, y0, x1, y1, thickness, r, g, b);
  const ang = Math.atan2(y1 - y0, x1 - x0);
  const head = thickness * 3.2;
  const a1 = ang + Math.PI * 0.82;
  const a2 = ang - Math.PI * 0.82;
  line(buf, w, x1, y1, x1 + Math.cos(a1) * head, y1 + Math.sin(a1) * head, thickness, r, g, b);
  line(buf, w, x1, y1, x1 + Math.cos(a2) * head, y1 + Math.sin(a2) * head, thickness, r, g, b);
}

function drawIcon(size, transparentBg) {
  const buf = Buffer.alloc(size * size * 4);
  if (transparentBg) {
    for (let i = 0; i < buf.length; i += 4) buf[i + 3] = 0;
  } else {
    fill(buf, size, size, 27, 58, 47);
  }
  const cx = size * 0.5;
  const cy = size * 0.52;
  disc(buf, size, cx, cy, size * 0.34, 18, 42, 34);
  // chalk grid
  for (let i = 1; i < 8; i++) {
    const p = size * (0.18 + i * 0.08);
    line(buf, size, size * 0.18, p, size * 0.82, p, size * 0.006, 70, 110, 92);
    line(buf, size, p, size * 0.18, p, size * 0.82, size * 0.006, 70, 110, 92);
  }
  // orbit
  const rx = size * 0.28;
  const ry = size * 0.16;
  for (let t = 0; t < Math.PI * 2; t += 0.01) {
    const x = cx + Math.cos(t) * rx;
    const y = cy + Math.sin(t) * ry;
    disc(buf, size, x, y, size * 0.008, 232, 196, 104);
  }
  disc(buf, size, cx + rx * 0.72, cy - ry * 0.55, size * 0.035, 244, 232, 196);
  // force arrow
  arrow(buf, size, size * 0.28, size * 0.7, size * 0.7, size * 0.32, size * 0.028, 126, 214, 186);
  // small component legs
  line(buf, size, size * 0.28, size * 0.7, size * 0.7, size * 0.7, size * 0.012, 196, 168, 92);
  line(buf, size, size * 0.7, size * 0.7, size * 0.7, size * 0.32, size * 0.012, 196, 168, 92);
  return buf;
}

function write(name, size, withAlpha, transparentBg = false) {
  const rgba = drawIcon(size, transparentBg);
  const png = encodePng(size, size, rgba, withAlpha);
  writeFileSync(join(outDir, name), png);
  console.log('wrote', name, png.length, 'bytes');
}

write('icon.png', 1024, false, false);
write('splash-icon.png', 1024, true, true);
write('android-icon-foreground.png', 1024, true, true);
write('favicon.png', 64, false, false);
write('splash.png', 1284, false, false);
