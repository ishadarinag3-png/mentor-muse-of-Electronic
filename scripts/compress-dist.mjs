#!/usr/bin/env node
/**
 * compress-dist.mjs — FA-015 build-time pre-compression (no new deps).
 *
 * Walks dist/ after `vite build` and writes a `.gz` (zlib gzip, level 9) and
 * a `.br` (zlib brotli, quality 11) sibling next to every JS / CSS / HTML /
 * SVG / JSON / webmanifest asset larger than 1 KB. server.ts serves the
 * pre-compressed variant when the client advertises the encoding, so the
 * production server needs no on-the-fly compression middleware and pays no
 * per-request CPU cost.
 *
 * Deliberately NOT compressed: PDFs (Range streaming must stay byte-exact —
 * /books/*.pdf is served by its own static mount and never passes through
 * this pipeline), photos (JPEG/WebP are already compressed formats), the
 * service worker's precache payloads are unaffected (the SW fetches the
 * plain URLs; the server negotiates encoding transparently), and font files
 * (WOFF2 is already a compressed format).
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, brotliCompressSync, constants as zlibConstants } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(root, 'dist');

const COMPRESSIBLE = new Set(['.js', '.mjs', '.css', '.html', '.svg', '.json', '.webmanifest']);
const MIN_BYTES = 1024;

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

let files = 0;
let srcBytes = 0;
let gzBytes = 0;
let brBytes = 0;

for (const file of walk(distDir)) {
  if (file.endsWith('.gz') || file.endsWith('.br')) continue;
  if (!COMPRESSIBLE.has(extname(file).toLowerCase())) continue;
  const buf = readFileSync(file);
  if (buf.length < MIN_BYTES) continue;
  const gz = gzipSync(buf, { level: 9 });
  const br = brotliCompressSync(buf, {
    params: {
      [zlibConstants.BROTLI_PARAM_QUALITY]: 11,
      [zlibConstants.BROTLI_PARAM_SIZE_HINT]: buf.length,
    },
  });
  writeFileSync(`${file}.gz`, gz);
  writeFileSync(`${file}.br`, br);
  files++;
  srcBytes += buf.length;
  gzBytes += gz.length;
  brBytes += br.length;
}

console.log(
  `[compress-dist] ${files} asset(s): ${srcBytes} B -> gzip ${gzBytes} B / brotli ${brBytes} B`
);
