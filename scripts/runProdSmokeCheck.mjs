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
 *   2b. FA-019 lesson journey: from the Course tab, open a lesson in the
 *      full-screen reader, advance one step, and close back to the list.
 *   2d. Side-panel regression: at phone width the drawer opens fresh,
 *      shows the 15 canonical topic groups (and no Books & Reference
 *      quick link), and — Knight's reported bug — opens AGAIN after a
 *      full lesson journey.
 *   2e. iPhone safe-area regression: with a CDP-emulated 47px top safe
 *      area (Dynamic-Island standalone PWA), the sticky header must pad
 *      itself out of the system status band, no header control may sit
 *      inside the band or overlap another, all first-row targets are
 *      >= 40px, and the hamburger still opens the drawer (whose close
 *      button must also clear the band). The full-screen course reader
 *      (fixed inset-0) must apply the same compensation: its root pads
 *      by the inset and its Back/close control clears the band at
 *      >= 40px.
 *   2f. Phone-navigation regression (Knight's strict requirements,
 *      2026-11-18): R1 — a backdrop tap closes the drawer and the page
 *      underneath is tappable again; R2 — after scrolling 1500px the
 *      sticky header keeps the hamburger at the top, hittable, and
 *      able to open the drawer (overflow-x:hidden on html/body had
 *      silently disabled position:sticky); R3 — the dedicated Back
 *      button is present even on a fresh Overview load, goes back when
 *      there is history, and performs its Home/top fallback without
 *      error when there is not.
 *   2g. Side-panel topic-tree visibility regression (Knight's iPhone
 *      report, 2026-11-18: "side panel being concealed by other
 *      layer"): at a SHORT phone viewport (393x700 — Chrome iOS's web
 *      area once its toolbars are subtracted) the drawer's shrink-0
 *      sections (~643px) starved the flex-1 topic tree to ~35px, so
 *      the tree rendered but was clipped to a sliver. In BOTH themes
 *      the tree must now keep a usable height (>= 100px), its first
 *      group title must be legible (contrast >= 3 against the surface
 *      behind it) and hittable, the nav centre must hit-test inside
 *      the nav, and a collapsed group must expand to reveal lessons.
 *      (§2d checks the tree's DOM at full height; it cannot see this
 *      failure — geometry at a short viewport is the point here.)
 *   2p. Side-panel single-column regression (Knight's screenshot,
 *      2026-12-06: the nav/account card cut the tree mid-row and the
 *      drawer's bottom was clipped): at phone width the tree must NOT
 *      be a nested scroller (natural height, overflow visible), the
 *      drawer's sections must stack in flow without overlap, the
 *      drawer itself must scroll (scroll range > 0), and scrolling it
 *      to the end must bring the footer fully into the viewport.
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
      assertRendered('landing renders (desktop 1280x800)', obs, errors);
      // Tracker removal (Knight's order, 2026-11-17): the Overview chart
      // trackers (D3 weekly-goal chart, weekly activity, daily goals,
      // study-time stats) were deleted, so the old "D3 chart mounts when
      // scrolled into view" check has no target any more. Its FA-001
      // regression intent — the landing page renders fully in the
      // production build without crashing — is preserved: scroll the
      // whole page, then assert the Overview's ONE simple progress
      // element is present with the correct totals, every tracker
      // section is absent, and the page stayed error-free.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await new Promise((r) => setTimeout(r, 700));
      const overviewProbe = await page.evaluate(() => {
        const progress = document.getElementById('overview-curriculum-progress');
        return {
          hasProgress:
            !!progress && /of\s+103\s+lessons completed/.test(progress.textContent || ''),
          hasTracker: !!(
            document.getElementById('daily-lesson-goal-section') ||
            document.getElementById('d3-weekly-goal-barchart-section') ||
            document.getElementById('user-statistics-summary-panel')
          ),
        };
      });
      record(
        'overview shows simple curriculum progress; tracker widgets absent',
        overviewProbe.hasProgress &&
          !overviewProbe.hasTracker &&
          errors.filter((e) => e.startsWith('PAGEERROR')).length === 0,
        `hasProgress=${overviewProbe.hasProgress} hasTracker=${overviewProbe.hasTracker}`
      );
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
        'MCQ & Viva',
        'Arduino & Circuit Projects',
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

    // 2b) FA-019 lesson journey — Course tab → full-screen reader → step → close.
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 1280, height: 800 });
      const errors = [];
      wireErrors(page, errors);
      await gotoAndSettle(page, `${base}/`);

      const stepLabel = () =>
        page.evaluate(() => {
          const c = document.getElementById('full-screen-study-container');
          if (!c) return null;
          const badge = Array.from(c.querySelectorAll('span')).find((s) =>
            /Step \d+ of \d+/.test(s.textContent || '')
          );
          return {
            textLen: c.innerText.trim().length,
            step: badge ? badge.textContent.trim() : null,
            title: c.querySelector('h1, h2') ? c.querySelector('h1, h2').textContent.trim() : null,
          };
        });

      try {
        // Open the Course tab and wait for lesson cards with start buttons.
        const navClicked = await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll('header button, header a'));
          const btn = btns.find(
            (b) => b.textContent && b.textContent.trim().includes('Circuit Theory Course') &&
              b.getBoundingClientRect().width > 0
          );
          if (btn) { btn.click(); return true; }
          return false;
        });
        let startCount = 0;
        if (navClicked) {
          for (let i = 0; i < 30 && startCount === 0; i++) {
            startCount = await page.evaluate(
              () => document.querySelectorAll('[id^="start-lesson-"]').length
            );
            if (startCount === 0) await new Promise((r) => setTimeout(r, 500));
          }
        }
        const listErrors = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'lesson journey: Course tab lists startable lessons',
          navClicked && startCount > 0 && listErrors.length === 0,
          listErrors.length > 0
            ? `page error: ${listErrors[0].slice(0, 180)}`
            : `${startCount} lessons with start buttons`
        );

        // Open the first lesson in the full-screen reader.
        let reader = null;
        if (navClicked && startCount > 0) {
          await page.evaluate(() => {
            const btns = Array.from(document.querySelectorAll('[id^="start-lesson-"]'));
            const btn = btns.find((b) => b.getBoundingClientRect().width > 0) || btns[0];
            if (btn) btn.click();
          });
          try {
            await page.waitForFunction(
              () => !!document.getElementById('full-screen-study-container'),
              { timeout: 30000 }
            );
          } catch { /* reader state asserted below */ }
          await new Promise((r) => setTimeout(r, 1500));
          reader = await stepLabel();
        }
        const openErrors = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'lesson journey: reader opens with content (Step 1 of 6)',
          !!reader && reader.textLen > 200 && reader.step === 'Step 1 of 6' && openErrors.length === 0,
          openErrors.length > 0
            ? `page error: ${openErrors[0].slice(0, 180)}`
            : reader
              ? `"${(reader.title || '').slice(0, 60)}", text=${reader.textLen} chars, ${reader.step}`
              : 'reader did not mount'
        );

        // Advance one step inside the reader.
        let stepped = null;
        if (reader) {
          const nextEnabled = await page.evaluate(() => {
            const btn = document.getElementById('study-next-btn');
            if (btn && !btn.disabled) { btn.click(); return true; }
            return false;
          });
          if (nextEnabled) {
            await new Promise((r) => setTimeout(r, 1200));
            stepped = await stepLabel();
          }
        }
        const stepErrors = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'lesson journey: advancing one step works (Step 2 of 6)',
          !!stepped && stepped.step === 'Step 2 of 6' && stepped.textLen > 200 && stepErrors.length === 0,
          stepErrors.length > 0
            ? `page error: ${stepErrors[0].slice(0, 180)}`
            : stepped
              ? `${stepped.step}, text=${stepped.textLen} chars`
              : 'could not advance (Next button missing/disabled or reader closed)'
        );

        // Close the reader back to the lesson list.
        let closed = null;
        if (reader) {
          await page.evaluate(() => {
            const btn = document.getElementById('back-to-curriculum-btn');
            if (btn) btn.click();
          });
          await new Promise((r) => setTimeout(r, 1500));
          closed = await page.evaluate(() => ({
            readerGone: !document.getElementById('full-screen-study-container'),
            startCount: document.querySelectorAll('[id^="start-lesson-"]').length,
          }));
        }
        const closeErrors = errors.filter((e) => e.startsWith('PAGEERROR'));
        const listObs = await observe(page);
        record(
          'lesson journey: closing reader returns to lesson list',
          !!closed && closed.readerGone && closed.startCount > 0 && listObs.rootChildren > 0 && closeErrors.length === 0,
          closeErrors.length > 0
            ? `page error: ${closeErrors[0].slice(0, 180)}`
            : closed
              ? `reader closed, ${closed.startCount} lessons listed again`
              : 'reader was never open'
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-lesson-list-after-journey.png') });
        }
      } catch (err) {
        record('lesson journey: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2c) FA-005/FA-006/FA-007 navigation foundation — the URL reflects
    // the active tab, a refresh preserves it, and browser Back/Forward
    // move between tabs inside the app (never ejecting the user).
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 1280, height: 800 });
      const errors = [];
      wireErrors(page, errors);
      await gotoAndSettle(page, `${base}/`);
      const clickTab = (label) =>
        page.evaluate((text) => {
          const btns = Array.from(document.querySelectorAll('header button, header a'));
          const btn = btns.find(
            (b) => b.textContent && b.textContent.trim().includes(text) &&
              b.getBoundingClientRect().width > 0
          );
          if (btn) { btn.click(); return true; }
          return false;
        }, label);
      const urlTab = () =>
        page.evaluate(() => new URLSearchParams(window.location.search).get('tab'));
      try {
        await clickTab('Circuit Theory Course');
        await new Promise((r) => setTimeout(r, 2200));
        await clickTab('Calculator');
        await new Promise((r) => setTimeout(r, 2200));
        const tabAfterClicks = await urlTab();
        const clickErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'navigation: URL reflects the active tab',
          tabAfterClicks === 'calculator' && clickErrs.length === 0,
          clickErrs.length > 0 ? `page error: ${clickErrs[0].slice(0, 180)}` : `?tab=${tabAfterClicks}`
        );

        await page.reload({ waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
        await new Promise((r) => setTimeout(r, 3000));
        const tabAfterReload = await urlTab();
        const stillCalculator = await page.evaluate(() =>
          document.body.innerText.includes('Electronics Engineering Calculator')
        );
        const reloadObs = await observe(page);
        record(
          'navigation: refresh preserves the tab',
          tabAfterReload === 'calculator' && stillCalculator && reloadObs.rootChildren > 0,
          `?tab=${tabAfterReload}, calculator breadcrumb=${stillCalculator}`
        );

        await page.goBack().catch(() => {});
        await new Promise((r) => setTimeout(r, 2200));
        const tabAfterBack = await urlTab();
        const backObs = await observe(page);
        record(
          'navigation: browser Back returns to the previous tab',
          tabAfterBack === 'curriculum' && backObs.rootChildren > 0,
          `?tab=${tabAfterBack}`
        );

        await page.goForward().catch(() => {});
        await new Promise((r) => setTimeout(r, 2200));
        const tabAfterForward = await urlTab();
        const navErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'navigation: browser Forward re-applies the tab',
          tabAfterForward === 'calculator' && navErrs.length === 0,
          navErrs.length > 0 ? `page error: ${navErrs[0].slice(0, 180)}` : `?tab=${tabAfterForward}`
        );
      } catch (err) {
        record('navigation: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2d) Side-panel regression (Knight's phone report): the drawer opened
    // on a fresh load but never again after watching a lesson. Journey at
    // phone width: open panel fresh → verify the canonical-topic tree and
    // the quick links → close → open a course lesson → close the reader →
    // the panel MUST open again.
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true });
      const errors = [];
      wireErrors(page, errors);
      await gotoAndSettle(page, `${base}/`);
      const drawerVisible = () =>
        page.evaluate(() => {
          const d = document.getElementById('side-panel-drawer');
          if (!d) return false;
          const r = d.getBoundingClientRect();
          return r.width > 0 && r.x > -50;
        });
      try {
        await page.tap('#side-panel-open-btn');
        await new Promise((r) => setTimeout(r, 900));
        const freshOpen = await drawerVisible();
        const freshErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'side panel: opens on fresh load (phone)',
          freshOpen && freshErrs.length === 0,
          freshErrs.length > 0 ? `page error: ${freshErrs[0].slice(0, 180)}` : ''
        );

        const tree = await page.evaluate(() => {
          const groups = Array.from(document.querySelectorAll('[id^="side-panel-group-"]'));
          return {
            groupCount: groups.length,
            firstGroupText: groups.length > 0 ? (groups[0].textContent || '').trim() : '',
            // Knight's order (2026-11-18): the drawer's progress window
            // was removed entirely — the check now asserts its ABSENCE
            // (it previously asserted the count text '0/85').
            hasProgressWindow: !!document.getElementById('side-panel-progress-count'),
            hasBooksLink: !!document.getElementById('side-panel-link-books'),
            hasHomeLink: !!document.getElementById('side-panel-link-overview'),
            hasComponentsLink: !!document.getElementById('side-panel-link-components'),
            hasCalculatorLink: !!document.getElementById('side-panel-link-calculator'),
          };
        });
        record(
          'side panel: 15 canonical topic groups, no progress window, no Books & Reference link',
          tree.groupCount === 15 &&
            tree.firstGroupText.includes('Atomic Structure & Charge') &&
            !tree.hasProgressWindow &&
            !tree.hasBooksLink &&
            tree.hasHomeLink &&
            tree.hasComponentsLink &&
            tree.hasCalculatorLink,
          `groups=${tree.groupCount}, first="${tree.firstGroupText.slice(0, 60)}", progressWindow=${tree.hasProgressWindow}, booksLink=${tree.hasBooksLink}`
        );

        await page.tap('#side-panel-close-btn');
        await new Promise((r) => setTimeout(r, 700));
        const unmounted = await page.evaluate(() => !document.getElementById('side-panel-drawer'));
        record('side panel: drawer unmounts after close', unmounted, '');

        // Lesson journey: Course tab → first lesson → reader Back.
        await page.tap('#mobile-nav-btn-curriculum');
        await page.waitForFunction(
          () => document.querySelectorAll('[id^="start-lesson-"]').length > 0,
          { timeout: 30000 }
        );
        await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll('[id^="start-lesson-"]'));
          const btn = btns.find((b) => b.getBoundingClientRect().width > 0) || btns[0];
          if (btn) btn.click();
        });
        await page.waitForFunction(
          () => !!document.getElementById('full-screen-study-container'),
          { timeout: 30000 }
        );
        await new Promise((r) => setTimeout(r, 1200));
        await page.tap('#back-to-curriculum-btn');
        await new Promise((r) => setTimeout(r, 1500));
        const readerGone = await page.evaluate(
          () => !document.getElementById('full-screen-study-container')
        );

        await page.tap('#side-panel-open-btn');
        await new Promise((r) => setTimeout(r, 900));
        const reopened = await drawerVisible();
        const journeyErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'side panel: opens again after a lesson journey (Knight regression)',
          readerGone && reopened && journeyErrs.length === 0,
          journeyErrs.length > 0
            ? `page error: ${journeyErrs[0].slice(0, 180)}`
            : `readerGone=${readerGone}, panelReopened=${reopened}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-side-panel-after-lesson.png') });
        }
      } catch (err) {
        record('side panel: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2e) iPhone safe-area regression (Knight's iPhone 15 Pro report,
    // 2026-11-18): in an installed (standalone) PWA the status bar /
    // Dynamic Island overlays the top 47 CSS px of the web view, and iOS
    // claims touches that start in that band — the header rendered
    // straight into it (no safe-area padding), so the clock/island
    // painted over the controls and the hamburger appeared dead.
    // Chromium has no system UI, so the band is emulated with a CDP
    // safe-area override and the fix is asserted geometrically: the
    // sticky header pads itself by env(safe-area-inset-top), every
    // first-row control starts at or below the band with a >= 40px
    // target, no two header controls overlap, and the hamburger tap
    // still opens the drawer (whose close button also clears the band).
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 393, height: 852, hasTouch: true, isMobile: true });
      const errors = [];
      wireErrors(page, errors);
      try {
        const cdp = await page.createCDPSession();
        await cdp.send('Emulation.setSafeAreaInsetsOverride', {
          insets: { top: 47, left: 0, right: 0, bottom: 34 },
        });
        await gotoAndSettle(page, `${base}/`);
        // Render the Back pill too (the state in Knight's screenshot).
        await page.tap('#mobile-nav-btn-syllabus');
        await new Promise((r) => setTimeout(r, 800));
        const geo = await page.evaluate(() => {
          const box = (el) => {
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
          };
          const header = document.querySelector('header');
          const controls = {
            burger: box(document.getElementById('side-panel-open-btn')),
            back: box(document.getElementById('header-global-back-btn')),
            brand: box(document.getElementById('brand-logo-btn')),
            search: box(document.getElementById('header-global-search-input')),
          };
          const present = Object.values(controls).filter(Boolean);
          let overlap = false;
          for (let i = 0; i < present.length; i++) {
            for (let j = i + 1; j < present.length; j++) {
              const a = present[i];
              const b = present[j];
              if (
                Math.min(a.right, b.right) - Math.max(a.x, b.x) > 0 &&
                Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y) > 0
              ) {
                overlap = true;
              }
            }
          }
          return {
            headerPadTop: header ? getComputedStyle(header).paddingTop : null,
            controls,
            allBelowBand: present.every((b) => b.y >= 47),
            allTargets40: present.every((b) => b.h >= 40),
            overlap,
          };
        });
        const geoErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'iphone safe-area: header pads 47px; controls below the status band, >=40px, no overlaps',
          geo.headerPadTop === '47px' &&
            geo.allBelowBand &&
            geo.allTargets40 &&
            !geo.overlap &&
            geoErrs.length === 0,
          `padTop=${geo.headerPadTop}, burgerY=${geo.controls.burger ? Math.round(geo.controls.burger.y) : 'n/a'}, backH=${geo.controls.back ? Math.round(geo.controls.back.h) : 'n/a'}, searchH=${geo.controls.search ? Math.round(geo.controls.search.h) : 'n/a'}, overlap=${geo.overlap}`
        );

        await page.tap('#side-panel-open-btn');
        await new Promise((r) => setTimeout(r, 900));
        const panel = await page.evaluate(() => {
          const d = document.getElementById('side-panel-drawer');
          const close = document.getElementById('side-panel-close-btn');
          if (!d || !close) return { open: false, closeY: null };
          const r = close.getBoundingClientRect();
          return { open: d.getBoundingClientRect().width > 0, closeY: r.y };
        });
        record(
          'iphone safe-area: hamburger opens panel; drawer close button below the band',
          panel.open && panel.closeY !== null && panel.closeY >= 47,
          `open=${panel.open}, closeY=${panel.closeY}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-iphone-safe-area-panel.png') });
        }

        // Reader follow-on (Knight approved extending the same fix to
        // the two lesson readers): the full-screen course reader is
        // fixed inset-0 and had the same missing compensation, so its
        // root must pad by the inset and its Back/close control must
        // clear the band at >= 40px. The syllabus lesson modal received
        // the identical fix on its panel; its open path runs through
        // content-level navigation (folder card -> module pill ->
        // lesson row) rather than chrome, so it is asserted by the
        // phase's geometry driver, not this harness (see
        // IPHONE-HEADER-PANEL-FIX-REPORT.md, readers addendum).
        await page.tap('#side-panel-close-btn');
        await page.waitForFunction(() => !document.getElementById('side-panel-drawer'), {
          timeout: 10000,
        });
        await page.tap('#mobile-nav-btn-curriculum');
        await page.waitForFunction(
          () => document.querySelectorAll('[id^="start-lesson-"]').length > 0,
          { timeout: 30000 }
        );
        await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll('[id^="start-lesson-"]'));
          const btn = btns.find((b) => b.getBoundingClientRect().width > 0) || btns[0];
          if (btn) btn.click();
        });
        await page.waitForFunction(() => !!document.getElementById('full-screen-study-container'), {
          timeout: 30000,
        });
        await new Promise((r) => setTimeout(r, 1200));
        const reader = await page.evaluate(() => {
          const container = document.getElementById('full-screen-study-container');
          const header = container ? container.querySelector('.lesson-header') : null;
          const back = document.getElementById('back-to-curriculum-btn');
          const hr = header ? header.getBoundingClientRect() : null;
          const br = back ? back.getBoundingClientRect() : null;
          return {
            padTop: container ? getComputedStyle(container).paddingTop : null,
            headerY: hr ? hr.y : null,
            backY: br ? br.y : null,
            backH: br ? br.height : null,
          };
        });
        const readerErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'iphone safe-area: course reader pads 47px; Back/close below the band, >=40px',
          reader.padTop === '47px' &&
            reader.headerY !== null &&
            reader.headerY >= 47 &&
            reader.backY !== null &&
            reader.backY >= 47 &&
            reader.backH !== null &&
            reader.backH >= 40 &&
            readerErrs.length === 0,
          readerErrs.length > 0
            ? `page error: ${readerErrs[0].slice(0, 180)}`
            : `padTop=${reader.padTop}, headerY=${reader.headerY !== null ? Math.round(reader.headerY) : 'n/a'}, backY=${reader.backY !== null ? Math.round(reader.backY) : 'n/a'}, backH=${reader.backH !== null ? Math.round(reader.backH) : 'n/a'}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-iphone-safe-area-reader.png') });
        }
      } catch (err) {
        record('iphone safe-area: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2f) Phone-navigation regression (Knight's iPhone 15 Pro report,
    // 2026-11-18) — his three strict requirements:
    //   R1 the panel must never trap him: the backdrop is now a real
    //      <button> (iOS Safari does not deliver tap→click to a plain
    //      div through React's root-delegated listeners); a tap on it
    //      must close the drawer AND the page underneath must be
    //      tappable again immediately.
    //   R2 the hamburger must remain: overflow-x:hidden on html/body
    //      silently disabled the sticky header, so the whole header
    //      scrolled away with the page and the menu button "suddenly
    //      disappeared". With overflow-x:clip the header sticks — after
    //      a 1500px scroll the hamburger is still at the top, hittable,
    //      and opens the drawer.
    //   R3 a dedicated Back button, always present: it used to be
    //      unmounted whenever the in-app history was empty (a fresh
    //      Overview load). It is now always rendered; with history it
    //      goes back, and without history it performs the defined
    //      Home/top fallback instead of being absent or dead.
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 393, height: 852, hasTouch: true, isMobile: true });
      const errors = [];
      wireErrors(page, errors);
      try {
        const cdp = await page.createCDPSession();
        await cdp.send('Emulation.setSafeAreaInsetsOverride', {
          insets: { top: 47, left: 0, right: 0, bottom: 34 },
        });
        await gotoAndSettle(page, `${base}/`);

        // R3: Back present on a fresh Overview load (previously absent).
        const backFresh = await page.evaluate(() => {
          const b = document.getElementById('header-global-back-btn');
          if (!b) return { present: false, h: 0 };
          const r = b.getBoundingClientRect();
          return { present: true, h: r.height };
        });
        record(
          'phone nav: Back button present on fresh Overview (R3)',
          backFresh.present && backFresh.h >= 40,
          `present=${backFresh.present}, h=${Math.round(backFresh.h)}`
        );

        // R3: with history it goes back to Overview; there it remains
        // present, and a second tap runs the fallback without error.
        await page.tap('#mobile-nav-btn-syllabus');
        await new Promise((r) => setTimeout(r, 800));
        await page.tap('#header-global-back-btn');
        await new Promise((r) => setTimeout(r, 1000));
        const afterBack = await page.evaluate(() => ({
          backPresent: !!document.getElementById('header-global-back-btn'),
          activeOverview: !!document.querySelector('#mobile-nav-btn-overview.nav-signal-active'),
        }));
        record(
          'phone nav: Back returns from a tab to Overview and remains present (R3)',
          afterBack.backPresent && afterBack.activeOverview,
          `backPresent=${afterBack.backPresent}, activeOverview=${afterBack.activeOverview}`
        );
        await page.tap('#header-global-back-btn');
        await new Promise((r) => setTimeout(r, 800));
        const fallback = await page.evaluate(() => ({
          backPresent: !!document.getElementById('header-global-back-btn'),
          activeOverview: !!document.querySelector('#mobile-nav-btn-overview.nav-signal-active'),
        }));
        const fbErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'phone nav: Back on Overview performs its fallback without error (R3)',
          fallback.backPresent && fallback.activeOverview && fbErrs.length === 0,
          `backPresent=${fallback.backPresent}, activeOverview=${fallback.activeOverview}, pageErrors=${fbErrs.length}`
        );

        // R1: backdrop tap closes the drawer; page tappable afterwards.
        await page.tap('#side-panel-open-btn');
        await new Promise((r) => setTimeout(r, 900));
        await page.touchscreen.tap(370, 400);
        await new Promise((r) => setTimeout(r, 900));
        const drawerGone = await page.evaluate(() => !document.getElementById('side-panel-drawer'));
        await page.tap('#mobile-nav-btn-syllabus');
        await new Promise((r) => setTimeout(r, 800));
        const pageTappable = await page.evaluate(
          () => !!document.querySelector('#mobile-nav-btn-syllabus.nav-signal-active')
        );
        record(
          'phone nav: backdrop tap closes panel; page underneath tappable (R1)',
          drawerGone && pageTappable,
          `drawerGone=${drawerGone}, pageTappable=${pageTappable}`
        );

        // R2: scroll far down a long page — the sticky header must keep
        // the hamburger pinned at the top, hittable, and functional.
        await page.tap('#mobile-nav-btn-curriculum');
        await page.waitForFunction(
          () => document.querySelectorAll('[id^="start-lesson-"]').length > 0,
          { timeout: 30000 }
        );
        await page.evaluate(() => window.scrollTo(0, 1500));
        await new Promise((r) => setTimeout(r, 600));
        const stuck = await page.evaluate(() => {
          const b = document.getElementById('side-panel-open-btn');
          if (!b) return { present: false, y: null, selfHit: false, scrollY: window.scrollY };
          const r = b.getBoundingClientRect();
          const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return {
            present: true,
            y: r.y,
            selfHit: !!el && !!el.closest('#side-panel-open-btn'),
            scrollY: window.scrollY,
          };
        });
        record(
          'phone nav: hamburger stays at top + hittable after scrolling 1500px (R2)',
          stuck.present &&
            stuck.y !== null &&
            stuck.y >= 47 &&
            stuck.y < 130 &&
            stuck.selfHit &&
            stuck.scrollY > 1000,
          `y=${stuck.y !== null ? Math.round(stuck.y) : 'n/a'}, selfHit=${stuck.selfHit}, scrollY=${stuck.scrollY}`
        );
        await page.tap('#side-panel-open-btn');
        await new Promise((r) => setTimeout(r, 900));
        const openedScrolled = await page.evaluate(() => {
          const d = document.getElementById('side-panel-drawer');
          return !!d && d.getBoundingClientRect().width > 0;
        });
        record(
          'phone nav: hamburger still opens the panel from a scrolled page (R2)',
          openedScrolled,
          `opened=${openedScrolled}`
        );
        await page.tap('#side-panel-close-btn');
        await new Promise((r) => setTimeout(r, 700));
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-phone-nav.png') });
        }
      } catch (err) {
        record('phone nav: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2g) Side-panel topic-tree visibility at a SHORT viewport, in both
    // themes (Knight's "concealed by other layer" report): the tree is
    // the drawer's only flexible section, so on Chrome iOS (whose web
    // viewport is ~677px once toolbars are subtracted) the ~643px of
    // shrink-0 sections squeezed it to ~35px — rendered, legible in
    // colour (16:1 on paper), but clipped to a sliver. The fix gives
    // the tree a min-height and lets the drawer itself scroll for the
    // overflow. These checks measure GEOMETRY + hit-testing, which is
    // exactly what §2d's DOM assertions cannot see.
    // (2026-12-06: the drawer was restructured again after Knight's
    // screenshot showed the min-height band-aid still clipped rows
    // under the quick-links card — below lg the tree now takes its
    // natural height in the drawer's single scrolling column, so
    // navClientHeight here reads the tree's full in-flow height and
    // the centre hit-probe targets the nav's VISIBLE band. The
    // assertions themselves — height >= 100, contrast >= 3, hit-tests
    // inside the nav, expansion reveals lessons — are unchanged. §2p
    // pins the single-column structure itself.)
    for (const themeName of ['light', 'dark']) {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 393, height: 700, hasTouch: true, isMobile: true });
      const errors = [];
      wireErrors(page, errors);
      try {
        await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: themeName }]);
        const cdp = await page.createCDPSession();
        await cdp.send('Emulation.setSafeAreaInsetsOverride', {
          insets: { top: 47, left: 0, right: 0, bottom: 34 },
        });
        await page.evaluateOnNewDocument(() => {
          try {
            localStorage.setItem('elec_app_theme_preference', 'system');
          } catch { /* storage unavailable — default theme applies */ }
        });
        await gotoAndSettle(page, `${base}/`);
        await page.tap('#side-panel-open-btn');
        await new Promise((r) => setTimeout(r, 900));
        const probe = await page.evaluate(() => {
          const lum = (rgb) => {
            const f = (c) => {
              c /= 255;
              return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            };
            return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
          };
          const parse = (s) => {
            const m = /rgba?\(([^)]+)\)/.exec(s || '');
            return m ? m[1].split(',').slice(0, 3).map(Number) : null;
          };
          const nav = document.getElementById('side-panel-topic-tree');
          if (!nav) return { missing: true };
          const navR = nav.getBoundingClientRect();
          const firstGroup = nav.querySelector('[id^="side-panel-group-"]');
          const titleSpan = firstGroup ? firstGroup.querySelector('span.flex-1') : null;
          let contrast = null;
          let titleHitInside = false;
          if (titleSpan) {
            const fg = parse(getComputedStyle(titleSpan).color);
            let el = titleSpan;
            let bg = null;
            while (el && el !== document.body) {
              const b = getComputedStyle(el).backgroundColor;
              if (b && b !== 'rgba(0, 0, 0, 0)' && b !== 'transparent') { bg = parse(b); break; }
              el = el.parentElement;
            }
            if (fg && bg) {
              const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
              contrast = (hi + 0.05) / (lo + 0.05);
            }
            const tr = titleSpan.getBoundingClientRect();
            const hit = document.elementFromPoint(tr.x + tr.width / 2, tr.y + tr.height / 2);
            titleHitInside = !!hit && !!hit.closest('[id^="side-panel-group-"]');
          }
          // Probe point: the centre of the nav's VISIBLE band. Since
          // the 2026-12-06 single-column fix the tree takes its natural
          // height in the drawer's flow, so at a short viewport the
          // nav's geometric centre can sit below the fold; the property
          // under test is unchanged — a visible point of the nav must
          // hit-test inside the nav (nothing covering it).
          const visTop = Math.max(navR.y, 0);
          const visBottom = Math.min(navR.bottom, window.innerHeight);
          const centreHit = document.elementFromPoint(
            navR.x + navR.width / 2,
            Math.min(Math.max(navR.y + navR.height / 2, visTop + 2), visBottom - 2)
          );
          const firstLesson = nav.querySelector('[id^="side-panel-lesson-"]');
          let lessonHit = false;
          if (firstLesson) {
            const lr = firstLesson.getBoundingClientRect();
            const el = document.elementFromPoint(lr.x + lr.width / 2, lr.y + lr.height / 2);
            lessonHit = !!el && (el === firstLesson || firstLesson.contains(el));
          }
          return {
            dataTheme: document.documentElement.getAttribute('data-theme'),
            navClientHeight: nav.clientHeight,
            contrast,
            titleHitInside,
            centreInsideNav: !!centreHit && !!centreHit.closest('#side-panel-topic-tree'),
            lessonCount: nav.querySelectorAll('[id^="side-panel-lesson-"]').length,
            lessonHit,
          };
        });
        const probeErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          `side panel tree: visible + legible at short viewport (${themeName})`,
          !probe.missing &&
            probe.dataTheme === themeName &&
            probe.navClientHeight >= 100 &&
            probe.contrast !== null &&
            probe.contrast >= 3 &&
            probe.titleHitInside &&
            probe.centreInsideNav &&
            probe.lessonCount > 0 &&
            probe.lessonHit &&
            probeErrs.length === 0,
          probe.missing
            ? 'topic tree nav not found'
            : `theme=${probe.dataTheme}, navClientHeight=${probe.navClientHeight}, contrast=${probe.contrast !== null ? probe.contrast.toFixed(2) : 'n/a'}, titleHit=${probe.titleHitInside}, centreInNav=${probe.centreInsideNav}, lessons=${probe.lessonCount}, lessonHit=${probe.lessonHit}`
        );

        // Expand a collapsed group: its lessons must appear.
        const expand = await page.evaluate(() => {
          const nav = document.getElementById('side-panel-topic-tree');
          const groups = Array.from(nav.querySelectorAll('[id^="side-panel-group-"]'));
          const collapsed = groups.find((g) => g.getAttribute('aria-expanded') === 'false');
          if (!collapsed) return { ok: false, reason: 'no collapsed group found' };
          const before = nav.querySelectorAll('[id^="side-panel-lesson-"]').length;
          collapsed.scrollIntoView({ block: 'center' });
          collapsed.click();
          return { ok: true, id: collapsed.id, before };
        });
        await new Promise((r) => setTimeout(r, 500));
        const expanded = expand.ok
          ? await page.evaluate(
              (id) => {
                const nav = document.getElementById('side-panel-topic-tree');
                const g = document.getElementById(id);
                return {
                  aria: g ? g.getAttribute('aria-expanded') : null,
                  after: nav.querySelectorAll('[id^="side-panel-lesson-"]').length,
                };
              },
              expand.id
            )
          : { aria: null, after: 0 };
        record(
          `side panel tree: collapsed group expands to reveal lessons (${themeName})`,
          expand.ok && expanded.aria === 'true' && expanded.after > expand.before,
          expand.ok
            ? `${expand.id}: lessons ${expand.before} -> ${expanded.after}`
            : expand.reason || 'expansion failed'
        );
        if (screenshotDir) {
          await page.screenshot({
            path: join(screenshotDir, `smoke-side-panel-tree-${themeName}.png`),
          });
        }
      } catch (err) {
        record(`side panel tree: completed without harness error (${themeName})`, false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2h) Side-panel EXHAUSTIVE tree (Knight's order, 2026-11-18): the
    // panel lists every lesson chapter in the app in three collapsible
    // sections — Circuit Theory Course (15 topics · 103 lessons),
    // Electronics Syllabus (26 folders · 115 lessons), Component Library
    // (12 chapters · 120 lessons) — with counts computed from the
    // registries, and the drawer's progress window is gone entirely.
    // Journeys per theme: sections + counts render (the Syllabus /
    // Component data arrives via lazy chunks after first open); a
    // syllabus folder expands and a syllabus-only lesson opens in the
    // Syllabus lesson modal; a component chapter expands and a lesson
    // opens in the Component Library.
    for (const themeName of ['light', 'dark']) {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 393, height: 852, hasTouch: true, isMobile: true });
      const errors = [];
      wireErrors(page, errors);
      try {
        await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: themeName }]);
        const cdp = await page.createCDPSession();
        await cdp.send('Emulation.setSafeAreaInsetsOverride', {
          insets: { top: 47, left: 0, right: 0, bottom: 34 },
        });
        await page.evaluateOnNewDocument(() => {
          try {
            localStorage.setItem('elec_app_theme_preference', 'system');
          } catch { /* storage unavailable — default theme applies */ }
        });
        await gotoAndSettle(page, `${base}/`);
        await page.tap('#side-panel-open-btn');
        await new Promise((r) => setTimeout(r, 900));

        // Section headers carry registry-computed counts; the Syllabus
        // and Component counts arrive with their lazy data chunks.
        await page.waitForFunction(
          () => {
            const s = document.getElementById('side-panel-section-syllabus');
            const c = document.getElementById('side-panel-section-components');
            return (
              !!s &&
              !!c &&
              (s.textContent || '').includes('26 folders') &&
              (c.textContent || '').includes('12 chapters')
            );
          },
          { timeout: 30000 }
        );
        const sections = await page.evaluate(() => {
          const txt = (id) => (document.getElementById(id) || {}).textContent || '';
          return {
            course: txt('side-panel-section-course'),
            syllabus: txt('side-panel-section-syllabus'),
            components: txt('side-panel-section-components'),
            hasProgressWindow: !!document.getElementById('side-panel-progress-count'),
          };
        });
        const sectionErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          `side panel exhaustive: three sections with registry counts, no progress window (${themeName})`,
          sections.course.includes('15 topics') &&
            sections.course.includes('103 lessons') &&
            sections.syllabus.includes('26 folders') &&
            sections.syllabus.includes('115 lessons') &&
            sections.components.includes('12 chapters') &&
            sections.components.includes('120 lessons') &&
            !sections.hasProgressWindow &&
            sectionErrs.length === 0,
          `course="${sections.course.trim()}", syllabus="${sections.syllabus.trim()}", components="${sections.components.trim()}", progressWindow=${sections.hasProgressWindow}`
        );

        // Syllabus journey: expand the section, expand Folder 09, open
        // its I2C lesson (syllabus-only) in the Syllabus lesson modal.
        await page.evaluate(() => {
          const s = document.getElementById('side-panel-section-syllabus');
          if (s) {
            s.scrollIntoView({ block: 'center' });
            s.click();
          }
        });
        await new Promise((r) => setTimeout(r, 500));
        const folderCount = await page.evaluate(
          () => document.querySelectorAll('[id^="side-panel-sylfolder-"]').length
        );
        await page.evaluate(() => {
          const f = document.getElementById('side-panel-sylfolder-folder-09-microcontrollers');
          if (f) {
            f.scrollIntoView({ block: 'center' });
            f.click();
          }
        });
        await new Promise((r) => setTimeout(r, 500));
        const sylLessonCount = await page.evaluate(
          () => document.querySelectorAll('[id^="side-panel-syl-lesson-"]').length
        );
        record(
          `side panel exhaustive: syllabus section lists 26 folders, Folder 09 expands to its 2 lessons (${themeName})`,
          folderCount === 26 && sylLessonCount === 2,
          `folders=${folderCount}, folder09Lessons=${sylLessonCount}`
        );
        await page.evaluate(() => {
          const l = document.getElementById('side-panel-syl-lesson-lesson-09-i2c-open-drain');
          if (l) {
            l.scrollIntoView({ block: 'center' });
            l.click();
          }
        });
        await page.waitForFunction(
          () => !!document.getElementById('syllabus-lesson-modal-container'),
          { timeout: 30000 }
        );
        await new Promise((r) => setTimeout(r, 800));
        const sylOpened = await page.evaluate(() => ({
          modal: !!document.getElementById('syllabus-lesson-modal-container'),
          drawerGone: !document.getElementById('side-panel-drawer'),
        }));
        record(
          `side panel exhaustive: syllabus lesson opens in the Syllabus lesson modal (${themeName})`,
          sylOpened.modal && sylOpened.drawerGone,
          `modal=${sylOpened.modal}, drawerGone=${sylOpened.drawerGone}`
        );
        if (screenshotDir) {
          await page.screenshot({
            path: join(screenshotDir, `smoke-side-panel-exhaustive-syllabus-${themeName}.png`),
          });
        }
        await page.tap('#syllabus-lesson-back-btn');
        await page.waitForFunction(
          () => !document.getElementById('syllabus-lesson-modal-container'),
          { timeout: 15000 }
        );
        await new Promise((r) => setTimeout(r, 600));

        // Component journey: reopen, expand the section, expand the
        // Resistors chapter, open its first lesson in the library.
        await page.tap('#side-panel-open-btn');
        await new Promise((r) => setTimeout(r, 900));
        await page.evaluate(() => {
          const s = document.getElementById('side-panel-section-components');
          if (s) {
            s.scrollIntoView({ block: 'center' });
            s.click();
          }
        });
        await new Promise((r) => setTimeout(r, 500));
        const catCount = await page.evaluate(
          () => document.querySelectorAll('[id^="side-panel-compcat-"]').length
        );
        await page.evaluate(() => {
          const c = document.getElementById('side-panel-compcat-comp-cat-01-resistors');
          if (c) {
            c.scrollIntoView({ block: 'center' });
            c.click();
          }
        });
        await new Promise((r) => setTimeout(r, 500));
        const compLessonCount = await page.evaluate(
          () => document.querySelectorAll('[id^="side-panel-comp-lesson-"]').length
        );
        record(
          `side panel exhaustive: component section lists 12 chapters, Resistors expands to its 16 lessons (${themeName})`,
          catCount === 12 && compLessonCount === 16,
          `chapters=${catCount}, resistorLessons=${compLessonCount}`
        );
        await page.evaluate(() => {
          const l = document.getElementById('side-panel-comp-lesson-comp-res-lesson-01');
          if (l) {
            l.scrollIntoView({ block: 'center' });
            l.click();
          }
        });
        await page.waitForFunction(
          () => !document.getElementById('side-panel-drawer'),
          { timeout: 30000 }
        );
        await page.waitForFunction(
          () => (document.body.innerText || '').includes('Lesson 1 of 16'),
          { timeout: 30000 }
        );
        await new Promise((r) => setTimeout(r, 800));
        const compOpened = await page.evaluate(() => ({
          hasCompleteToggle: Array.from(document.querySelectorAll('button')).some((b) => {
            const t = (b.textContent || '').trim();
            return t === 'Mark Complete' || t === 'Completed';
          }),
          drawerGone: !document.getElementById('side-panel-drawer'),
        }));
        const compErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          `side panel exhaustive: component lesson opens in the Component Library (${themeName})`,
          compOpened.hasCompleteToggle && compOpened.drawerGone && compErrs.length === 0,
          `completeToggle=${compOpened.hasCompleteToggle}, drawerGone=${compOpened.drawerGone}`
        );
        if (screenshotDir) {
          await page.screenshot({
            path: join(screenshotDir, `smoke-side-panel-exhaustive-components-${themeName}.png`),
          });
        }
      } catch (err) {
        record(`side panel exhaustive: completed without harness error (${themeName})`, false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2i) MCQ & Viva tab (GAP-FILL PHASE 2A + 2B): the aggregated MCQ
    // bank renders its set picker with all three source groups and the
    // runtime-computed total, Practice mode gives instant feedback on
    // answering, and Answer Key mode lists questions with their answers.
    // The viva section (2B) renders one flashcard set and one read set
    // per course chapter; a flashcard hides its model answer until the
    // reveal tap, and Read mode lists the chapter's full Q&A.
    // All at phone width, with zero page errors throughout.
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844 });
      const errors = [];
      wireErrors(page, errors);
      try {
        await gotoAndSettle(page, `${base}/?tab=mcq`);
        await page.waitForSelector('#mcq-set-list', { timeout: 30000 });
        await new Promise((r) => setTimeout(r, 800));
        const picker = await page.evaluate(() => {
          const totalEl = document.getElementById('mcq-total-count');
          const vivaTotalEl = document.getElementById('viva-total-count');
          return {
            totalText: totalEl ? (totalEl.textContent || '').trim() : '',
            hasCourse: !!document.getElementById('mcq-group-course'),
            hasSyllabus: !!document.getElementById('mcq-group-syllabus'),
            hasComponents: !!document.getElementById('mcq-group-components'),
            practiceCount: document.querySelectorAll('[data-mcq-practice]').length,
            answerKeyCount: document.querySelectorAll('[data-mcq-answerkey]').length,
            hasViva: !!document.getElementById('mcq-group-viva'),
            vivaTotalText: vivaTotalEl ? (vivaTotalEl.textContent || '').trim() : '',
            vivaFlashCount: document.querySelectorAll('[data-viva-flash]').length,
            vivaReadCount: document.querySelectorAll('[data-viva-read]').length,
          };
        });
        const pickerErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'mcq tab: set picker renders all three groups',
          /\d+/.test(picker.totalText) &&
            picker.hasCourse &&
            picker.hasSyllabus &&
            picker.hasComponents &&
            picker.practiceCount > 0 &&
            picker.answerKeyCount > 0 &&
            pickerErrs.length === 0,
          pickerErrs.length > 0
            ? `page error: ${pickerErrs[0].slice(0, 180)}`
            : `total="${picker.totalText}", groups course=${picker.hasCourse} syllabus=${picker.hasSyllabus} components=${picker.hasComponents}, practiceButtons=${picker.practiceCount}, answerKeyButtons=${picker.answerKeyCount}`
        );
        // GAP-FILL PHASE 2B: the picker also carries the viva section —
        // one flashcard set and one read set per course chapter, with a
        // runtime-computed viva total.
        record(
          'mcq tab: viva section renders chapterwise sets',
          picker.hasViva &&
            /\d+/.test(picker.vivaTotalText) &&
            picker.vivaFlashCount >= 9 &&
            picker.vivaReadCount >= 9 &&
            pickerErrs.length === 0,
          pickerErrs.length > 0
            ? `page error: ${pickerErrs[0].slice(0, 180)}`
            : `viva group=${picker.hasViva}, vivaTotal="${picker.vivaTotalText}", flashButtons=${picker.vivaFlashCount}, readButtons=${picker.vivaReadCount}`
        );

        // Practice: open the first set, answer the first question.
        await page.click('[data-mcq-practice]');
        await page.waitForSelector('#mcq-question-card', { timeout: 30000 });
        await new Promise((r) => setTimeout(r, 500));
        await page.click('[data-mcq-option]');
        await page.waitForSelector('#mcq-feedback', { timeout: 15000 });
        const feedback = await page.evaluate(() => {
          const fb = document.getElementById('mcq-feedback');
          return { present: !!fb, textLen: fb ? (fb.textContent || '').trim().length : 0 };
        });
        const practiceErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'mcq practice: answering shows instant feedback',
          feedback.present && feedback.textLen > 0 && practiceErrs.length === 0,
          practiceErrs.length > 0
            ? `page error: ${practiceErrs[0].slice(0, 180)}`
            : `feedback present=${feedback.present}, text=${feedback.textLen} chars`
        );

        // Back to the picker, then open the first Answer Key.
        await page.click('#mcq-back-to-sets');
        await page.waitForSelector('#mcq-set-list', { timeout: 30000 });
        await new Promise((r) => setTimeout(r, 500));
        await page.click('[data-mcq-answerkey]');
        await page.waitForSelector('#mcq-answer-key', { timeout: 30000 });
        await new Promise((r) => setTimeout(r, 500));
        const keyProbe = await page.evaluate(() => ({
          itemCount: document.querySelectorAll('[data-mcq-key-item]').length,
        }));
        const keyErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'mcq answer key: lists questions with answers',
          keyProbe.itemCount >= 1 && keyErrs.length === 0,
          keyErrs.length > 0
            ? `page error: ${keyErrs[0].slice(0, 180)}`
            : `key items=${keyProbe.itemCount}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-mcq-answer-key.png') });
        }

        // Viva flashcards (PHASE 2B): back to the picker, open the first
        // viva set as flashcards — the model answer must NOT be visible
        // before the reveal — then reveal it.
        await page.click('#mcq-back-to-sets');
        await page.waitForSelector('#mcq-set-list', { timeout: 30000 });
        await new Promise((r) => setTimeout(r, 500));
        await page.click('[data-viva-flash]');
        await page.waitForSelector('#viva-flashcard', { timeout: 30000 });
        await new Promise((r) => setTimeout(r, 500));
        const beforeReveal = await page.evaluate(() => ({
          answerPresent: !!document.getElementById('viva-answer'),
          questionLen: (document.querySelector('[data-viva-question]')?.textContent || '').trim().length,
        }));
        await page.click('[data-viva-reveal]');
        await page.waitForSelector('#viva-answer', { timeout: 15000 });
        const afterReveal = await page.evaluate(() => {
          const a = document.getElementById('viva-answer');
          return { present: !!a, textLen: a ? (a.textContent || '').trim().length : 0 };
        });
        const vivaFlashErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'viva flashcards: question first, answer revealed on tap',
          !beforeReveal.answerPresent &&
            beforeReveal.questionLen > 0 &&
            afterReveal.present &&
            afterReveal.textLen > 0 &&
            vivaFlashErrs.length === 0,
          vivaFlashErrs.length > 0
            ? `page error: ${vivaFlashErrs[0].slice(0, 180)}`
            : `answerBeforeReveal=${beforeReveal.answerPresent}, question=${beforeReveal.questionLen} chars, answerAfterReveal=${afterReveal.textLen} chars`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-viva-flashcard.png') });
        }

        // Viva read view: back to the picker, open the first viva set
        // in Read mode — the full Q&A list renders like notes.
        await page.click('#viva-back-to-sets');
        await page.waitForSelector('#mcq-set-list', { timeout: 30000 });
        await new Promise((r) => setTimeout(r, 500));
        await page.click('[data-viva-read]');
        await page.waitForSelector('#viva-read-list', { timeout: 30000 });
        await new Promise((r) => setTimeout(r, 500));
        const readProbe = await page.evaluate(() => ({
          itemCount: document.querySelectorAll('[data-viva-read-item]').length,
        }));
        const vivaReadErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'viva read view: lists the chapter Q&A like notes',
          readProbe.itemCount >= 8 && vivaReadErrs.length === 0,
          vivaReadErrs.length > 0
            ? `page error: ${vivaReadErrs[0].slice(0, 180)}`
            : `read items=${readProbe.itemCount}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-viva-read.png') });
        }
      } catch (err) {
        record('mcq tab: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2j) GAP-FILL PHASE 3, Sub-Phase 1 Stage 2 (Arduino integration):
    // the first Arduino lessons are real course lessons. A deep link
    // opens the Uno pinout lesson in the reader and its Step 4 renders
    // the drawn pinout diagram (primary visual); a second deep link
    // opens the sketch-anatomy lesson and its Step 4 renders the
    // compile-verified code card. (Additions only — no existing check
    // was changed for this section.)
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844 });
      const errors = [];
      wireErrors(page, errors);
      const stepBadge = () =>
        page.evaluate(() => {
          const c = document.getElementById('full-screen-study-container');
          if (!c) return null;
          const badge = Array.from(c.querySelectorAll('span')).find((s) =>
            /Step \d+ of \d+/.test(s.textContent || '')
          );
          return badge ? badge.textContent.trim() : null;
        });
      const gotoStep4 = async () => {
        for (let i = 0; i < 3; i++) {
          const clicked = await page.evaluate(() => {
            const btn = document.getElementById('study-next-btn');
            if (btn && !btn.disabled) { btn.click(); return true; }
            return false;
          });
          if (!clicked) return false;
          await new Promise((r) => setTimeout(r, 900));
        }
        return true;
      };
      try {
        // Pinout lesson: deep link → reader → Step 4 diagram renders.
        await gotoAndSettle(page, `${base}/?tab=curriculum&lesson=ard-uno-pinout-specs`);
        try {
          await page.waitForFunction(
            () => !!document.getElementById('full-screen-study-container'),
            { timeout: 30000 }
          );
        } catch { /* reader state asserted below */ }
        await new Promise((r) => setTimeout(r, 1200));
        const advanced = await gotoStep4();
        const badge = await stepBadge();
        const pinoutProbe = await page.evaluate(() => {
          const c = document.getElementById('full-screen-study-container');
          if (!c) return { titlePresent: false, benchSvgs: 0 };
          const panels = Array.from(c.querySelectorAll('.bench-panel'));
          return {
            titlePresent: (c.innerText || '').includes('The complete Uno pinout'),
            benchSvgs: panels.reduce((n, p) => n + p.querySelectorAll('svg').length, 0),
          };
        });
        const pinErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'arduino journey: pinout lesson Step 4 renders the drawn pinout diagram',
          advanced && badge === 'Step 4 of 6' && pinoutProbe.titlePresent && pinoutProbe.benchSvgs > 0 && pinErrs.length === 0,
          pinErrs.length > 0
            ? `page error: ${pinErrs[0].slice(0, 180)}`
            : `step=${badge}, pinoutTitle=${pinoutProbe.titlePresent}, benchSvgs=${pinoutProbe.benchSvgs}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-arduino-pinout-step4.png') });
        }

        // Sketch-anatomy lesson: deep link → Step 4 code card renders.
        errors.length = 0;
        await gotoAndSettle(page, `${base}/?tab=curriculum&lesson=ard-sketch-anatomy`);
        try {
          await page.waitForFunction(
            () => !!document.getElementById('full-screen-study-container'),
            { timeout: 30000 }
          );
        } catch { /* reader state asserted below */ }
        await new Promise((r) => setTimeout(r, 1200));
        const advanced2 = await gotoStep4();
        const badge2 = await stepBadge();
        const codeProbe = await page.evaluate(() => {
          const card = document.getElementById('lesson-code-ard-l05-ex1');
          return {
            present: !!card,
            hasPinMode: !!card && (card.textContent || '').includes('pinMode'),
          };
        });
        const codeErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'arduino journey: sketch-anatomy Step 4 renders the code card',
          advanced2 && badge2 === 'Step 4 of 6' && codeProbe.present && codeProbe.hasPinMode && codeErrs.length === 0,
          codeErrs.length > 0
            ? `page error: ${codeErrs[0].slice(0, 180)}`
            : `step=${badge2}, codeCard=${codeProbe.present}, pinMode=${codeProbe.hasPinMode}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-arduino-code-step4.png') });
        }
      } catch (err) {
        record('arduino journey: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2k) GAP-FILL PHASE 3, Sub-Phase 2 (Arduino integration): the
    // second Arduino batch is integrated the same way. A deep link
    // opens the LDR night-light lesson and its Step 4 renders the
    // primary divider-wiring diagram and the compile-verified code
    // card. (Additions only — no existing check was changed for this
    // section.)
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844 });
      const errors = [];
      wireErrors(page, errors);
      const stepBadge = () =>
        page.evaluate(() => {
          const c = document.getElementById('full-screen-study-container');
          if (!c) return null;
          const badge = Array.from(c.querySelectorAll('span')).find((s) =>
            /Step \d+ of \d+/.test(s.textContent || '')
          );
          return badge ? badge.textContent.trim() : null;
        });
      const gotoStep4 = async () => {
        for (let i = 0; i < 3; i++) {
          const clicked = await page.evaluate(() => {
            const btn = document.getElementById('study-next-btn');
            if (btn && !btn.disabled) { btn.click(); return true; }
            return false;
          });
          if (!clicked) return false;
          await new Promise((r) => setTimeout(r, 900));
        }
        return true;
      };
      try {
        await gotoAndSettle(page, `${base}/?tab=curriculum&lesson=ard-ldr-night-light`);
        try {
          await page.waitForFunction(
            () => !!document.getElementById('full-screen-study-container'),
            { timeout: 30000 }
          );
        } catch { /* reader state asserted below */ }
        await new Promise((r) => setTimeout(r, 1200));
        const advanced = await gotoStep4();
        const badge = await stepBadge();
        const probe = await page.evaluate(() => {
          const c = document.getElementById('full-screen-study-container');
          if (!c) return { titlePresent: false, benchSvgs: 0, cardPresent: false, hasAnalogRead: false };
          const panels = Array.from(c.querySelectorAll('.bench-panel'));
          const card = document.getElementById('lesson-code-ard-l11-ex1');
          return {
            titlePresent: (c.innerText || '').includes('LDR divider wiring and the five simulated points'),
            benchSvgs: panels.reduce((n, p) => n + p.querySelectorAll('svg').length, 0),
            cardPresent: !!card,
            hasAnalogRead: !!card && (card.textContent || '').includes('analogRead'),
          };
        });
        const ldrErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'arduino 2 journey: LDR lesson Step 4 renders the divider wiring diagram',
          advanced && badge === 'Step 4 of 6' && probe.titlePresent && probe.benchSvgs > 0 && ldrErrs.length === 0,
          ldrErrs.length > 0
            ? `page error: ${ldrErrs[0].slice(0, 180)}`
            : `step=${badge}, ldrTitle=${probe.titlePresent}, benchSvgs=${probe.benchSvgs}`
        );
        record(
          'arduino 2 journey: LDR lesson Step 4 renders the code card',
          advanced && badge === 'Step 4 of 6' && probe.cardPresent && probe.hasAnalogRead && ldrErrs.length === 0,
          ldrErrs.length > 0
            ? `page error: ${ldrErrs[0].slice(0, 180)}`
            : `step=${badge}, codeCard=${probe.cardPresent}, analogRead=${probe.hasAnalogRead}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-arduino2-ldr-step4.png') });
        }
      } catch (err) {
        record('arduino 2 journey: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2l) GAP-FILL PHASE 3, Sub-Phase 3 (Arduino integration): the
    // third Arduino batch is integrated the same way. A deep link
    // opens the traffic-light controller lesson and its Step 4 renders
    // the primary traffic light wiring diagram and the
    // compile-verified code card. (Additions only — no existing check
    // was changed for this section.)
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844 });
      const errors = [];
      wireErrors(page, errors);
      const stepBadge = () =>
        page.evaluate(() => {
          const c = document.getElementById('full-screen-study-container');
          if (!c) return null;
          const badge = Array.from(c.querySelectorAll('span')).find((s) =>
            /Step \d+ of \d+/.test(s.textContent || '')
          );
          return badge ? badge.textContent.trim() : null;
        });
      const gotoStep4 = async () => {
        for (let i = 0; i < 3; i++) {
          const clicked = await page.evaluate(() => {
            const btn = document.getElementById('study-next-btn');
            if (btn && !btn.disabled) { btn.click(); return true; }
            return false;
          });
          if (!clicked) return false;
          await new Promise((r) => setTimeout(r, 900));
        }
        return true;
      };
      try {
        await gotoAndSettle(page, `${base}/?tab=curriculum&lesson=ard-traffic-light-controller`);
        try {
          await page.waitForFunction(
            () => !!document.getElementById('full-screen-study-container'),
            { timeout: 30000 }
          );
        } catch { /* reader state asserted below */ }
        await new Promise((r) => setTimeout(r, 1200));
        const advanced = await gotoStep4();
        const badge = await stepBadge();
        const probe = await page.evaluate(() => {
          const c = document.getElementById('full-screen-study-container');
          if (!c) return { titlePresent: false, benchSvgs: 0, cardPresent: false, hasShowPhase: false };
          const panels = Array.from(c.querySelectorAll('.bench-panel'));
          const card = document.getElementById('lesson-code-ard-l15-ex1');
          return {
            titlePresent: (c.innerText || '').includes('Traffic light wiring: three pins, three resistors'),
            benchSvgs: panels.reduce((n, p) => n + p.querySelectorAll('svg').length, 0),
            cardPresent: !!card,
            hasShowPhase: !!card && (card.textContent || '').includes('showPhase'),
          };
        });
        const trafficErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'arduino 3 journey: traffic-light lesson Step 4 renders the traffic light wiring diagram',
          advanced && badge === 'Step 4 of 6' && probe.titlePresent && probe.benchSvgs > 0 && trafficErrs.length === 0,
          trafficErrs.length > 0
            ? `page error: ${trafficErrs[0].slice(0, 180)}`
            : `step=${badge}, trafficTitle=${probe.titlePresent}, benchSvgs=${probe.benchSvgs}`
        );
        record(
          'arduino 3 journey: traffic-light lesson Step 4 renders the code card',
          advanced && badge === 'Step 4 of 6' && probe.cardPresent && probe.hasShowPhase && trafficErrs.length === 0,
          trafficErrs.length > 0
            ? `page error: ${trafficErrs[0].slice(0, 180)}`
            : `step=${badge}, codeCard=${probe.cardPresent}, showPhase=${probe.hasShowPhase}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-arduino3-traffic-step4.png') });
        }
      } catch (err) {
        record('arduino 3 journey: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2m) PAID COURSE UI: the paid-course tab renders the syllabus from
    // the public catalog API — course title, the ₹299 price, the free
    // preview badge on P1 Lesson 1 and lock icons on every other lesson —
    // while signed out. Opening the preview lesson shows the sign-in
    // prompt (the preview body is served only to signed-in users), and
    // opening a locked lesson shows the lock panel with the honest
    // "Enrolment opens soon" state (no fake checkout). The lesson bodies
    // themselves never reach this browser: they exist only behind the
    // API (proven by the paid-entitlements suite). (Additions only — no
    // existing check was changed for this section.)
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844 });
      const errors = [];
      wireErrors(page, errors);
      const clickLessonRow = (fragment) =>
        page.evaluate((text) => {
          const root = document.getElementById('paid-course-section');
          if (!root) return false;
          const btn = Array.from(root.querySelectorAll('button')).find(
            (b) => b.textContent && b.textContent.includes(text)
          );
          if (btn) { btn.click(); return true; }
          return false;
        }, fragment);
      try {
        await gotoAndSettle(page, `${base}/?tab=paidcourse`);
        try {
          await page.waitForFunction(
            () => document.querySelectorAll('[data-testid="paid-lesson-lock"]').length > 0,
            { timeout: 30000 }
          );
        } catch { /* catalog state asserted below */ }
        await new Promise((r) => setTimeout(r, 800));
        const pageProbe = await page.evaluate(() => {
          const root = document.getElementById('paid-course-section');
          if (!root) return { present: false, title: false, price: false, locks: 0, badges: 0, enrol: false };
          const h1 = root.querySelector('h1');
          return {
            present: true,
            title: !!h1 && (h1.textContent || '').includes('Arduino & Circuit Projects'),
            price: (root.innerText || '').includes('₹299'),
            locks: root.querySelectorAll('[data-testid="paid-lesson-lock"]').length,
            badges: root.querySelectorAll('[data-testid="paid-preview-badge"]').length,
            enrol: !!root.querySelector('[data-testid="paid-enrol-button"]'),
          };
        });
        const pageErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'paid course: page renders syllabus with price, preview badge and locks (signed out)',
          pageProbe.present && pageProbe.title && pageProbe.price && pageProbe.locks >= 10 &&
            pageProbe.badges >= 1 && pageProbe.enrol && pageErrs.length === 0,
          pageErrs.length > 0
            ? `page error: ${pageErrs[0].slice(0, 180)}`
            : `locks=${pageProbe.locks}, previewBadges=${pageProbe.badges}, price=${pageProbe.price}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-paid-course-page.png') });
        }

        // Exam Pack section (integration addition): while signed out it
        // shows the pack's real counts and its lock state — the questions
        // themselves live behind the API and never reach this browser.
        const examProbe = await page.evaluate(() => {
          const root = document.getElementById('paid-course-section');
          const section = root && root.querySelector('[data-testid="paid-exampack-section"]');
          if (!section) return { present: false, counts: false, lock: false };
          section.scrollIntoView({ block: 'start' });
          const text = section.innerText || '';
          return {
            present: true,
            counts: /\d+\s+viva/i.test(text) && /\d+\s+MCQ/.test(text) && /\d+\s+mock/i.test(text),
            lock: !!section.querySelector('[data-testid="paid-exampack-lock"]'),
          };
        });
        await new Promise((r) => setTimeout(r, 600));
        const examErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'paid course: exam pack section shows counts and lock state (signed out)',
          examProbe.present && examProbe.counts && examProbe.lock && examErrs.length === 0,
          examErrs.length > 0
            ? `page error: ${examErrs[0].slice(0, 180)}`
            : `present=${examProbe.present}, counts=${examProbe.counts}, lock=${examProbe.lock}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-paid-exampack-locked.png') });
        }

        // Paid notes section (integration addition): while signed out it
        // renders with its lock chip, and the what's-included list now
        // shows the paid notes PDF as Included — the PDF itself lives
        // behind the API and never reaches this browser.
        const notesProbe = await page.evaluate(() => {
          const root = document.getElementById('paid-course-section');
          const section = root && root.querySelector('[data-testid="paid-notes-section"]');
          if (!section || !root) return { present: false, lock: false, included: false };
          section.scrollIntoView({ block: 'start' });
          const includedItem = Array.from(root.querySelectorAll('li')).find(
            (li) => (li.textContent || '').includes('Paid notes PDF')
          );
          return {
            present: true,
            lock: !!section.querySelector('[data-testid="paid-notes-lock"]'),
            included: !!includedItem && (includedItem.textContent || '').includes('Included'),
          };
        });
        await new Promise((r) => setTimeout(r, 600));
        const notesErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'paid course: notes section shows lock state and Included chip (signed out)',
          notesProbe.present && notesProbe.lock && notesProbe.included && notesErrs.length === 0,
          notesErrs.length > 0
            ? `page error: ${notesErrs[0].slice(0, 180)}`
            : `present=${notesProbe.present}, lock=${notesProbe.lock}, included=${notesProbe.included}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-paid-notes-locked.png') });
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await new Promise((r) => setTimeout(r, 400));

        // Preview lesson while signed out → the sign-in prompt panel.
        const clickedPreview = await clickLessonRow('Powering Projects Properly');
        await new Promise((r) => setTimeout(r, 1200));
        const previewProbe = await page.evaluate(() => {
          const root = document.getElementById('paid-course-section');
          return !!root && (root.innerText || '').includes('Please sign in to read the free preview');
        });
        const previewErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'paid course: preview lesson asks for sign-in while signed out',
          clickedPreview && previewProbe && previewErrs.length === 0,
          previewErrs.length > 0
            ? `page error: ${previewErrs[0].slice(0, 180)}`
            : `clicked=${clickedPreview}, signInPrompt=${previewProbe}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-paid-preview-signin.png') });
        }

        // Back to the syllabus, then a locked lesson → the lock panel.
        await page.evaluate(() => {
          const root = document.getElementById('paid-course-section');
          const btn = root && Array.from(root.querySelectorAll('button')).find(
            (b) => b.textContent && b.textContent.includes('Back to course syllabus')
          );
          if (btn) btn.click();
        });
        await new Promise((r) => setTimeout(r, 800));
        const clickedLocked = await clickLessonRow('Decoupling, bulk capacitance');
        await new Promise((r) => setTimeout(r, 1200));
        const lockProbe = await page.evaluate(() => {
          const root = document.getElementById('paid-course-section');
          if (!root) return { panel: false, enrolSoon: false };
          const text = root.innerText || '';
          return {
            panel: text.includes('locked on your account'),
            enrolSoon: text.includes('Enrolment opens soon'),
          };
        });
        const lockErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'paid course: locked lesson shows the lock panel with the honest enrolment state',
          clickedLocked && lockProbe.panel && lockProbe.enrolSoon && lockErrs.length === 0,
          lockErrs.length > 0
            ? `page error: ${lockErrs[0].slice(0, 180)}`
            : `clicked=${clickedLocked}, lockPanel=${lockProbe.panel}, enrolSoon=${lockProbe.enrolSoon}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-paid-locked-lesson.png') });
        }
      } catch (err) {
        record('paid course journey: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2n) PAID-COURSE HIGHLIGHT (Knight's request, 2026-11-22: "the paid
    // course should be highlighted in the website main heading"): at
    // phone width the mobile nav's paid-course button must carry the
    // highlight treatment + the ₹299 badge (other tabs stay plain), and
    // the Overview must show the slim paid-course banner, whose click
    // lands on the paid-course section — all error-free. (Additions
    // only — no existing check was changed for this section.)
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844 });
      const errors = [];
      wireErrors(page, errors);
      await gotoAndSettle(page, `${base}/`);
      try {
        const navProbe = await page.evaluate(() => {
          const paid = document.getElementById('mobile-nav-btn-paidcourse');
          const plain = document.getElementById('mobile-nav-btn-books');
          return {
            paidExists: !!paid,
            highlighted: !!paid && paid.classList.contains('nav-paidcourse-highlight'),
            badge: !!paid && !!paid.querySelector('[data-testid="nav-paidcourse-badge-mobile"]'),
            badgeText: paid ? paid.textContent || '' : '',
            otherPlain: !!plain && !plain.classList.contains('nav-paidcourse-highlight'),
          };
        });
        const navErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'paid highlight: mobile nav paid-course button is highlighted with the ₹299 badge, other tabs plain',
          navProbe.paidExists && navProbe.highlighted && navProbe.badge && navProbe.badgeText.includes('₹299') && navProbe.otherPlain && navErrs.length === 0,
          navErrs.length > 0
            ? `page error: ${navErrs[0].slice(0, 180)}`
            : `highlighted=${navProbe.highlighted}, badge=${navProbe.badge}, otherPlain=${navProbe.otherPlain}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-paid-highlight-nav.png') });
        }
        const bannerProbe = await page.evaluate(() => {
          const b = document.getElementById('overview-paidcourse-banner');
          return { exists: !!b, text: b ? b.textContent || '' : '' };
        });
        record(
          'paid highlight: overview banner shows the paid course with its ₹299 price',
          bannerProbe.exists && bannerProbe.text.includes('Arduino & Circuit Projects') && bannerProbe.text.includes('₹299'),
          `exists=${bannerProbe.exists}`
        );
        await page.evaluate(() => {
          const b = document.getElementById('overview-paidcourse-banner');
          if (b) b.click();
        });
        await page.waitForFunction(
          () => !!document.getElementById('paid-course-section'),
          { timeout: 20000 }
        ).catch(() => {});
        await new Promise((r) => setTimeout(r, 1500));
        const landed = await page.evaluate(() => !!document.getElementById('paid-course-section'));
        const clickErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'paid highlight: overview banner click opens the paid-course section without page errors',
          landed && clickErrs.length === 0,
          clickErrs.length > 0 ? `page error: ${clickErrs[0].slice(0, 180)}` : `landed=${landed}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-paid-highlight-banner.png') });
        }
      } catch (err) {
        record('paid highlight journey: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2o) CERTIFICATE WIRING (Paid Course Phase T3, 2026-11-22): the paid
    // tab's certificate panel renders its signed-out state (lock chip +
    // the honesty line), the PUBLIC verify API answers an honest 404 for
    // an unknown ID, and the public verify PAGE at /verify/<id> renders
    // the "no certificate found" state for a bogus ID — all error-free.
    // (The entitled/issued states are proven at HTTP level by the
    // paid-entitlements suite's Part G; no Firebase sign-in exists in
    // this harness, as in §2m. Additions only.)
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844 });
      const errors = [];
      wireErrors(page, errors);
      try {
        await gotoAndSettle(page, `${base}/?tab=paidcourse`);
        await page.waitForFunction(
          () => !!document.querySelector('[data-testid="paid-certificate-section"]'),
          { timeout: 20000 }
        ).catch(() => {});
        await new Promise((r) => setTimeout(r, 1000));
        const panelProbe = await page.evaluate(() => {
          const section = document.querySelector('[data-testid="paid-certificate-section"]');
          return {
            exists: !!section,
            lock: !!section && !!section.querySelector('[data-testid="paid-certificate-lock"]'),
            text: section ? section.textContent || '' : '',
          };
        });
        const panelErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'certificate: panel shows signed-out lock state with the not-accredited line',
          panelProbe.exists && panelProbe.lock &&
            panelProbe.text.includes('Certificate of completion') &&
            panelProbe.text.includes('not an accredited qualification') &&
            panelErrs.length === 0,
          panelErrs.length > 0
            ? `page error: ${panelErrs[0].slice(0, 180)}`
            : `exists=${panelProbe.exists}, lock=${panelProbe.lock}`
        );
        if (screenshotDir) {
          await page.evaluate(() => {
            const s = document.querySelector('[data-testid="paid-certificate-section"]');
            if (s) s.scrollIntoView({ block: 'start' });
          });
          await new Promise((r) => setTimeout(r, 600));
          await page.screenshot({ path: join(screenshotDir, 'smoke-paid-certificate-locked.png') });
        }

        // Public verify API: unknown (but well-formed) ID → honest 404.
        const verifyRes = await fetch(`${base}/api/verify/EEM-ABCDEFGH`);
        const verifyBody = await verifyRes.json().catch(() => null);
        record(
          'certificate: public verify API returns 404 NOT_FOUND for an unknown ID',
          verifyRes.status === 404 && !!verifyBody && verifyBody.success === false && verifyBody.error === 'NOT_FOUND',
          `status=${verifyRes.status}, error=${verifyBody && verifyBody.error}`
        );

        errors.length = 0;
        await gotoAndSettle(page, `${base}/verify/EEM-ABCDEFGH`);
        await page.waitForFunction(
          () => !!document.querySelector('[data-testid="verify-not-found"]'),
          { timeout: 20000 }
        ).catch(() => {});
        await new Promise((r) => setTimeout(r, 800));
        const verifyProbe = await page.evaluate(() => {
          const el = document.querySelector('[data-testid="verify-not-found"]');
          return { exists: !!el, text: el ? el.textContent || '' : '' };
        });
        const verifyErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'certificate: verify page shows "no certificate found" for a bogus ID',
          verifyProbe.exists && verifyProbe.text.includes('No certificate found') && verifyErrs.length === 0,
          verifyErrs.length > 0
            ? `page error: ${verifyErrs[0].slice(0, 180)}`
            : `exists=${verifyProbe.exists}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-verify-not-found.png') });
        }
      } catch (err) {
        record('certificate journey: completed without harness error', false, String(err).slice(0, 180));
      }
      await ctx.close();
    }

    // 2p) Side-panel SINGLE-COLUMN regression (Knight's screenshot,
    // 2026-12-06): the drawer's nav/account block rendered as a card
    // cutting the lesson tree mid-row, and the drawer's bottom was
    // clipped at the screen edge. Root structure: the tree was a
    // flex-1 NESTED scroller (overflow-y-auto) squeezed to ~180-210px
    // of its ~1060px by the drawer's shrink-0 sections; rows below
    // the tree box's edge lay under the following card (hit-tests at
    // their positions landed on the card — "link is not working");
    // the drawer itself had zero scroll range; and h-full sizing
    // against the large viewport plus no safe-area bottom padding
    // left the footer/install button behind mobile browser chrome.
    // The fix: below lg the drawer is one scrolling column (the aside
    // scrolls; the tree takes its natural height in flow), the drawer
    // height is h-dvh, and the footer pads for the safe area. At lg+
    // the desktop layout (tree flex-1, internal scroll, pinned
    // footer) is unchanged — §2g/§2d cover the tree, this section pins
    // the phone structure geometrically.
    {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true });
      const errors = [];
      wireErrors(page, errors);
      try {
        await gotoAndSettle(page, `${base}/`);
        await page.tap('#side-panel-open-btn');
        await new Promise((r) => setTimeout(r, 900));
        const probe = await page.evaluate(() => {
          const aside = document.getElementById('side-panel-drawer');
          const nav = document.getElementById('side-panel-topic-tree');
          if (!aside || !nav) return { missing: true };
          const box = (el) => {
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { top: r.top, bottom: r.bottom };
          };
          const header = aside.firstElementChild;
          const theme = header ? header.nextElementSibling : null;
          const quickBtn = document.getElementById('side-panel-link-overview');
          const quick = quickBtn ? quickBtn.parentElement : null;
          const storageBtn = document.getElementById('side-panel-storage-btn');
          const account = storageBtn ? storageBtn.parentElement : null;
          const aboutBtn = document.getElementById('side-panel-about-btn');
          const footer = aboutBtn ? aboutBtn.parentElement.parentElement : null;
          const boxes = [box(header), box(theme), box(nav), box(quick), box(account), box(footer)];
          let inFlow = boxes.every(Boolean);
          for (let i = 1; i < boxes.length && inFlow; i++) {
            if (boxes[i].top < boxes[i - 1].bottom - 1) inFlow = false;
          }
          // First rows of the tree: none may extend past the tree's
          // own box, and any row whose centre is on screen must
          // hit-test to itself (not to a following section).
          const navR = nav.getBoundingClientRect();
          const rows = Array.from(nav.querySelectorAll('[id^="side-panel-lesson-"]')).slice(0, 4);
          let rowsOk = rows.length > 0;
          for (const row of rows) {
            const r = row.getBoundingClientRect();
            if (r.top < navR.top - 1 || r.bottom > navR.bottom + 1) rowsOk = false;
            const cx = r.x + r.width / 2;
            const cy = r.y + r.height / 2;
            if (cy >= 0 && cy <= window.innerHeight) {
              const hit = document.elementFromPoint(cx, cy);
              if (!hit || (hit !== row && !row.contains(hit))) rowsOk = false;
            }
          }
          return {
            missing: false,
            navOverflowY: getComputedStyle(nav).overflowY,
            navClientHeight: nav.clientHeight,
            navScrollHeight: nav.scrollHeight,
            inFlow,
            rowsOk,
            asideScrollRange: aside.scrollHeight - aside.clientHeight,
            asideHeight: Math.round(aside.getBoundingClientRect().height),
            innerHeight: window.innerHeight,
          };
        });
        const probeErrs = errors.filter((e) => e.startsWith('PAGEERROR'));
        record(
          'side panel single-column: tree in flow (not a nested scroller), sections stacked, rows uncut (phone)',
          !probe.missing &&
            probe.navOverflowY === 'visible' &&
            probe.navScrollHeight <= probe.navClientHeight + 2 &&
            probe.inFlow &&
            probe.rowsOk &&
            probe.asideScrollRange > 0 &&
            Math.abs(probe.asideHeight - probe.innerHeight) <= 1 &&
            probeErrs.length === 0,
          probe.missing
            ? 'drawer or tree not found'
            : `overflowY=${probe.navOverflowY}, nav=${probe.navClientHeight}/${probe.navScrollHeight}, inFlow=${probe.inFlow}, rowsOk=${probe.rowsOk}, asideRange=${probe.asideScrollRange}, asideH=${probe.asideHeight}/${probe.innerHeight}`
        );

        // Scroll the ONE scroller (the drawer) to its end: the footer
        // (about / reset) must come fully into the viewport.
        const reach = await page.evaluate(() => {
          const aside = document.getElementById('side-panel-drawer');
          aside.scrollTop = aside.scrollHeight;
          return new Promise((resolve) =>
            setTimeout(() => {
              const aboutBtn = document.getElementById('side-panel-about-btn');
              const footer = aboutBtn ? aboutBtn.parentElement.parentElement : null;
              const fr = footer ? footer.getBoundingClientRect() : null;
              resolve({
                footerVisible: !!fr && fr.top >= 0 && fr.bottom <= window.innerHeight + 1,
                footerBottom: fr ? Math.round(fr.bottom) : null,
                innerHeight: window.innerHeight,
              });
            }, 450)
          );
        });
        record(
          'side panel single-column: drawer scroll brings the footer fully into view (phone)',
          reach.footerVisible,
          `footerBottom=${reach.footerBottom} / innerHeight=${reach.innerHeight}`
        );
        if (screenshotDir) {
          await page.screenshot({ path: join(screenshotDir, 'smoke-side-panel-single-column.png') });
        }
      } catch (err) {
        record('side panel single-column: completed without harness error', false, String(err).slice(0, 180));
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
