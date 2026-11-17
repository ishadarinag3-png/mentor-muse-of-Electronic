#!/usr/bin/env node
/**
 * decode-photos.mjs — Visual-First photo pipeline.
 *
 * Lesson photos are stored in the repo as base64 TEXT files in photos-src/
 * (the GitHub snapshot push cannot carry binary files). This script decodes
 * them into public/photos/, which Vite copies into dist/ at build time.
 * It runs automatically as the first step of `npm run build`, so local builds
 * and Render's build produce identical output. The decoded public/photos/
 * directory is gitignored — photos-src/*.b64 is the source of truth.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'photos-src');
const outDir = join(root, 'public', 'photos');

if (!existsSync(srcDir)) {
  console.log('[decode-photos] no photos-src/ directory — nothing to decode');
  process.exit(0);
}

mkdirSync(outDir, { recursive: true });
let count = 0;
for (const file of readdirSync(srcDir).filter((f) => f.endsWith('.b64')).sort()) {
  const b64 = readFileSync(join(srcDir, file), 'utf8').replace(/\s+/g, '');
  const buf = Buffer.from(b64, 'base64');
  // Sanity: every photo in this project is a JPEG (FF D8 FF).
  if (!(buf[0] === 0xff && buf[1] === 0xd8)) {
    throw new Error(`[decode-photos] ${file} did not decode to a JPEG — aborting build`);
  }
  const outName = file.replace(/\.b64$/, '.jpg');
  writeFileSync(join(outDir, outName), buf);
  count++;
}
console.log(`[decode-photos] decoded ${count} photo(s) into public/photos/`);
