#!/usr/bin/env node
/**
 * Production-build smoke check (FA-001 / FA-019 safety net).
 *
 * Serves the REAL production build (dist/ via dist-server/server.cjs with
 * NODE_ENV=production) and drives it in headless Chromium:
 *   1. Landing page renders at desktop and phone widths — no page errors,
 *      no white screen (#root populated, visible text present).
 *   2. Every main section (header nav) opens without a page error or a
 *      white screen.
 *   3. FA-002 regression: localStorage `elec_completed_lessons` seeded with
 *      wrong-type values ({"x":1}, 123, plus all four App stores seeded
 *      wrong-typed together) must NOT crash the app on reload.
 *
 * Usage:
 *   npm run test:smoke              # uses existing dist/ if present
 *   npm run test:smoke -- --rebuild # force a fresh `npm run build` first
 *   PUPPETEER_PATH=/path/to/puppeteer npm run test:smoke
 *
 * Puppeteer is resolved from (in order): $PUPPETEER_PATH, the project's
 * node_modules, /tmp/pwtest/node_modules. It is a dev-only tool and is
 * deliberately not a runtime dependency of the app.
 *
 * Exit code 0 = all checks passed, 1 = at least one failure.
 */
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const shotDirIdx = process.argv.indexOf('--screenshots');
const screenshotDir = shotDirIdx >= 0 ? process.argv[shotDirIdx + 1] : null;

const results = [];
function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

function loadPuppeteer() {
  const candidates = [];
  if (process.env.PUPPETEER_PATH) candidates.push(process.env.PUPPETEER_PATH);
  candidates.push(join(projectRoot, 'node_modules', 'puppeteer'));
  candidates.push('/tmp/pwtest/node_modules/puppeteer');
  for (const base of candidates) {
    try {
      const req = createRequire(join(base, 'package.json'));
      return req(base);
    } catch {
      /* try next candidate */
    }
  }
  throw new Error(
    'Puppeteer not found. Install it (e.g. `npm i -D puppeteer`) or set PUPPETEER_PATH.'
  );
}

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitForHealth(base, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${base}/api/health`);
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

async function observe(page) {
  return page.evaluate(() => {
    const root = document.getElementById('root');
    return {
      rootChildren: root ? root.children.length : -1,
      bodyTextLen: document.body ? document.body.innerText.trim().length : -1,
    };
  });
}

function assertRendered(name, obs, errors) {
  const errs = errors.filter((e) => e.startsWith('PAGEERROR'));
  if (errs.length > 0) return record(name, false, `page error: ${errs[0].slice(0, 180)}`);
  if (obs.rootChildren <= 0) return record(name, false, '#root is empty (white screen)');
  if (obs.bodyTextLen < 50) return record(name, false, `almost no visible text (${obs.bodyTextLen} chars)`);
  return record(name, true, `root children=${obs.rootChildren}, text=${obs.bodyTextLen} chars`);
}

async function gotoAndSettle(page, url) {
  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  } catch {
    /* fall through — the render assertions below are the real check */
  }
  await new Promise((r) => setTimeout(r, 3000));
}

async function main() {
  if (args.has('--rebuild') || !existsSync(join(projectRoot, 'dist', 'index.html')) || !existsSync(join(projectRoot, 'dist-server', 'server.cjs'))) {
    console.log('Building production bundle (npm run build)…');
    execFileSync('npm', ['run', 'build'], { cwd: projectRoot, stdio: 'inherit' });
  }

  const puppeteer = loadPuppeteer();
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const server = spawn('node', [join(projectRoot, 'dist-server', 'server.cjs')], {
    cwd: projectRoot,
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port) },
    stdio: 'pipe',
  });
  server.stderr.on('data', (d) => process.stderr.write(`[server] ${d}`));

  let browser;
  try {
    if (!(await waitForHealth(base))) {
      record('production server starts', false, `no /api/health 200 on ${base}`);
      return;
    }
    record('production server starts', true, base);

    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });

    const wireErrors = (page, sink) => {
      page.on('pageerror', (e) => sink.push(`PAGEERROR: ${e && e.message ? e.message : e}`));
    };

    // 1) Landing — desktop
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 1280, height: 800 });
      const errors = [];
      wireErrors(page, errors);
      await gotoAndSettle(page, `${base}/`);
      const obs = await observe(page);
      const hasChart = await page.evaluate(
        () => !!document.getElementById('d3-weekly-goal-barchart-section')
      );
      assertRendered('landing renders (desktop 1280x800)', obs, errors);
      record('weekly-goal D3 chart present on landing', hasChart, hasChart ? '' : 'chart section missing');
      if (screenshotDir) {
        mkdirSync(screenshotDir, { recursive: true });
        await page.screenshot({ path: join(screenshotDir, 'smoke-landing-desktop.png') });
      }
      await ctx.close();
    }

    // 2) Landing — phone + section sweep
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844 });
      const errors = [];
      wireErrors(page, errors);
      await gotoAndSettle(page, `${base}/`);
      assertRendered('landing renders (phone 390x844)', await observe(page), errors);
      if (screenshotDir) {
        await page.screenshot({ path: join(screenshotDir, 'smoke-landing-phone.png') });
      }
      await ctx.close();
    }

    // Section sweep at desktop width (header nav is fully visible there).
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 1280, height: 800 });
      const errors = [];
      wireErrors(page, errors);
      await gotoAndSettle(page, `${base}/`);
      const labels = [
        'Electronics Syllabus',
        'Circuit Theory Course',
        'Component Library',
        'Books',
        'AI Mentor',
        'Research',
        'Calculator',
        'Workbench',
        'Overview',
      ];
      for (const label of labels) {
        const before = errors.length;
        const clicked = await page.evaluate((text) => {
          const btns = Array.from(document.querySelectorAll('header button, header a'));
          const btn = btns.find(
            (b) => b.textContent && b.textContent.trim().includes(text) &&
              b.getBoundingClientRect().width > 0
          );
          if (btn) { btn.click(); return true; }
          return false;
        }, label);
        if (!clicked) {
          record(`section opens: ${label}`, false, 'nav control not found/clickable');
          continue;
        }
        await new Promise((r) => setTimeout(r, 2200));
        const obs = await observe(page);
        assertRendered(`section opens: ${label}`, obs, errors.slice(before));
      }
      await ctx.close();
    }

    // 3) FA-002 regression — wrong-type stored values must not crash the app.
    const corruptionCases = [
      ['elec_completed_lessons = {"x":1}', { elec_completed_lessons: '{"x":1}' }],
      ['elec_completed_lessons = 123', { elec_completed_lessons: '123' }],
      [
        'all four App stores wrong-typed',
        {
          elec_completed_lessons: '{"x":1}',
          elec_book_bookmarks: '[1,2,3]',
          elec_last_read_pages: '"oops"',
          elec_book_notes: '42',
        },
      ],
      [
        'mixed salvageable entries are kept',
        {
          elec_completed_lessons: '["ch1-lesson-1", 42, null, "ch1-lesson-2"]',
          elec_book_bookmarks: '{"book-a": [1, "x", 3], "book-b": "nope"}',
          elec_last_read_pages: '{"book-a": 7, "book-b": "9"}',
          elec_book_notes: '{"book-a": [{"id":"n1","page":2,"text":"hi","date":"2026-01-01"}, {"bad":true}]}',
        },
      ],
    ];
    for (const [name, seed] of corruptionCases) {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844 });
      const errors = [];
      wireErrors(page, errors);
      await gotoAndSettle(page, `${base}/`);
      await page.evaluate((entries) => {
        for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
      }, seed);
      errors.length = 0;
      try {
        await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
      } catch { /* assertions below decide */ }
      await new Promise((r) => setTimeout(r, 3000));
      assertRendered(`FA-002 seed: ${name}`, await observe(page), errors);
      if (name.startsWith('mixed salvageable')) {
        const stored = await page.evaluate(() => ({
          completed: localStorage.getItem('elec_completed_lessons'),
          bookmarks: localStorage.getItem('elec_book_bookmarks'),
          pages: localStorage.getItem('elec_last_read_pages'),
          notes: localStorage.getItem('elec_book_notes'),
        }));
        const salvaged =
          stored.completed === '["ch1-lesson-1","ch1-lesson-2"]' &&
          stored.bookmarks === '{"book-a":[1,3]}' &&
          stored.pages === '{"book-a":7}' &&
          stored.notes === '{"book-a":[{"id":"n1","page":2,"text":"hi","date":"2026-01-01"}]}';
        record('FA-002 salvage: valid entries preserved, invalid dropped', salvaged,
          salvaged ? '' : JSON.stringify(stored).slice(0, 220));
      }
      await ctx.close();
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.kill('SIGTERM');
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\nSMOKE CHECK: ${results.length - failed.length}/${results.length} passed`);
  if (failed.length > 0) process.exit(1);
}

main().catch((e) => {
  console.error('SMOKE CHECK ERRORED:', e);
  process.exit(1);
});
