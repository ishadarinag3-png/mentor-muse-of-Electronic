#!/usr/bin/env node
/**
 * decode-icons.mjs — App icon pipeline (mirrors decode-photos.mjs).
 *
 * The PWA / home-screen icons are stored in the repo as base64 TEXT files
 * in icons-src/ (the GitHub snapshot push cannot carry binary files). This
 * script decodes them into public/, which Vite copies into dist/ at build
 * time. It runs as part of `npm run build` (right after decode-photos), so
 * local builds and Render's build produce identical output. The decoded
 * public/*.png files are gitignored — icons-src/*.png.b64 is the source
 * of truth.
 *
 * Why PNG at all: iOS Safari cannot use an SVG (or an emoji) as the
 * apple-touch-icon, so Add-to-Home-Screen fell back to a plain letter
 * tile. The PNG set is: apple-touch-icon 180, icon-192, icon-512 and a
 * maskable 512 (motif centred in the safe zone, full-bleed background).
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'icons-src');
const outDir = join(root, 'public');

if (!existsSync(srcDir)) {
  console.log('[decode-icons] no icons-src/ directory — nothing to decode');
  process.exit(0);
}

mkdirSync(outDir, { recursive: true });
let count = 0;

for (const file of readdirSync(srcDir).filter((f) => f.endsWith('.png.b64')).sort()) {
  const b64 = readFileSync(join(srcDir, file), 'utf8').replace(/\s+/g, '');
  const buf = Buffer.from(b64, 'base64');
  // Sanity: every icon in this project is a PNG (89 50 4E 47 0D 0A 1A 0A).
  if (!(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47)) {
    throw new Error(`[decode-icons] ${file} did not decode to a PNG — aborting build`);
  }
  const outName = file.replace(/\.b64$/, '');
  writeFileSync(join(outDir, outName), buf);
  count++;
  console.log(`[decode-icons] ${file} -> public/${outName} (${buf.length} bytes)`);
}

console.log(`[decode-icons] decoded ${count} icon(s)`);
