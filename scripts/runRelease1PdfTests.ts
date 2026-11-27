import './setupDom';
import { dom } from './setupDom';
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import net from 'net';
import { spawn, execFileSync, type ChildProcess } from 'child_process';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

const origWarn = console.warn;
console.warn = (...args: any[]) => {
  const msg = typeof args[0] === 'string' ? args[0] : '';
  if (
    msg.includes('getPathGenerator') ||
    msg.includes('standardFontDataUrl') ||
    msg.includes('TextLayer rendering warning') ||
    msg.includes('Please use the `legacy` build')
  ) {
    return;
  }
  origWarn(...args);
};

function createMockCanvas(): HTMLCanvasElement {
  return dom.window.document.createElement('canvas');
}

// Import PDF utilities and React component
import {
  DEFAULT_PDF_RANGE_CHUNK_SIZE,
  loadPDFDocument,
  renderPDFPageToCanvas,
  extractPDFPageText,
  searchPDFDocument,
  cancelCanvasRender,
  clearPDFDocumentCache,
  setCustomPDFDocumentLoader,
  PDFDocumentRef
} from '../src/lib/books/pdfUtils';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { PDFCanvasViewer } from '../src/components/books/PDFCanvasViewer';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  details: string[];
}

function createMockTextLayerContainer(): HTMLElement {
  const children: any[] = [];
  const el: any = {
    style: {},
    innerHTML: '',
    children,
    replaceChildren: (...newChildren: any[]) => {
      children.length = 0;
      children.push(...newChildren);
    },
    appendChild: (child: any) => {
      children.push(child);
      return child;
    },
    append: (...nodes: any[]) => {
      children.push(...nodes);
    }
  };
  return el as HTMLElement;
}

async function generateMultiPageTestPdf(pageCount: number, bookLabel: string): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Add padding payload so the PDF exceeds 2 * DEFAULT_PDF_RANGE_CHUNK_SIZE (> 32 KB)
  const fillerParagraph =
    'Kirchhoff current and voltage laws govern lumped-element linear and nonlinear electronic networks under steady-state and transient excitation. '.repeat(
      12
    );

  for (let i = 1; i <= pageCount; i++) {
    const page = pdfDoc.addPage([612, 792]);
    page.drawText(`${bookLabel} — PAGE_${i}_MARKER — UniqueKeyword_${bookLabel}_P${i}`, {
      x: 50,
      y: 720,
      size: 14,
      font
    });
    page.drawText(fillerParagraph, {
      x: 50,
      y: 650,
      size: 9,
      font,
      maxWidth: 500,
      lineHeight: 12
    });
  }

  return await pdfDoc.save();
}

async function runTests() {
  const results: TestResult[] = [];
  const unhandledRejections: any[] = [];
  process.on('unhandledRejection', (reason) => {
    unhandledRejections.push(reason);
  });

  console.log('================================================================================');
  console.log('RELEASE 1 — FINAL CORRECTION & COMPONENT INTEGRATION TEST SUITE');
  console.log('================================================================================\n');

  console.log('Running Test A: Real React Component Integration...');

  // ---------------------------------------------------------------------------
  // TEST A: Real React Component Integration Test (PDFCanvasViewer Lifecycle)
  // ---------------------------------------------------------------------------
  {
    const details: string[] = [];
    let loadCallCount = 0;
    const loadedDocRefs: PDFDocumentRef[] = [];
    const destroyedDocProxies: any[] = [];

    // Create real test PDF fixture bytes
    const multiPagePdfA = await generateMultiPageTestPdf(25, 'BookAlpha');
    const multiPagePdfB = await generateMultiPageTestPdf(10, 'BookBeta');

    // Instrument loader hook to count calls and spy on loaded PDFDocumentProxies
    const instrumentedLoader = async (source: any, options: any): Promise<PDFDocumentRef> => {
      loadCallCount++;
      setCustomPDFDocumentLoader(null); // Bypass hook for real PDF loading
      try {
        const rawSource =
          source === 'test://book-alpha.pdf'
            ? multiPagePdfA
            : source === 'test://book-beta.pdf'
            ? multiPagePdfB
            : source;

        const ref = await loadPDFDocument(rawSource, options);
        const originalDestroy = ref.destroy.bind(ref);
        ref.destroy = async () => {
          destroyedDocProxies.push(ref.pdfDoc);
          return originalDestroy();
        };

        loadedDocRefs.push(ref);
        return ref;
      } finally {
        setCustomPDFDocumentLoader(instrumentedLoader);
      }
    };

    setCustomPDFDocumentLoader(instrumentedLoader);

    const container = dom.window.document.getElementById('root')!;
    container.innerHTML = '';
    const root = createRoot(container);

    let reportedPageText = '';
    let reportedCurrentPage = 0;
    let reportedTotalPages = 0;

    const onPageLoaded = (text: string, p: number, tot?: number) => {
      reportedPageText = text;
      reportedCurrentPage = p;
      if (tot) reportedTotalPages = tot;
    };

    try {
      // Step A: Mount PDFCanvasViewer with bookId = 'book-alpha'
      await act(async () => {
        root.render(
          React.createElement(PDFCanvasViewer, {
            bookId: 'book-alpha',
            pdfUrl: 'test://book-alpha.pdf',
            currentPageNum: 1,
            totalPages: 25,
            zoomLevel: 100,
            onPageChange: () => {},
            onPageLoaded,
            onZoomChange: () => {}
          })
        );
      });

      // Allow async loadDocument and initial page 1 render to settle
      for (let i = 0; i < 30; i++) {
        if (loadCallCount > 0 && loadedDocRefs.length > 0) break;
        await act(async () => {
          await new Promise((r) => setTimeout(r, 20));
        });
      }

      // Step B: Count actual calls to loadPDFDocument
      const initialLoadCount = loadCallCount;
      const initialProxy = loadedDocRefs[0]?.pdfDoc;

      // Step C: Change currentPageNum at least 20 times (pages 2 through 22)
      for (let p = 2; p <= 22; p++) {
        await act(async () => {
          root.render(
            React.createElement(PDFCanvasViewer, {
              bookId: 'book-alpha',
              pdfUrl: 'test://book-alpha.pdf',
              currentPageNum: p,
              totalPages: 25,
              zoomLevel: 100,
              onPageChange: () => {},
              onPageLoaded,
              onZoomChange: () => {}
            })
          );
        });
        await act(async () => {
          await new Promise((r) => setTimeout(r, 5));
        });
      }

      // Step D: Confirm the same PDFDocumentProxy is reused and the loading count remains one
      const loadCountAfter20Navs = loadCallCount;
      const sameProxyReused =
        loadedDocRefs.length === 1 &&
        loadedDocRefs[0]?.pdfDoc === initialProxy &&
        destroyedDocProxies.length === 0;

      // Step E: Change bookId and confirm exactly one new document load
      await act(async () => {
        root.render(
          React.createElement(PDFCanvasViewer, {
            bookId: 'book-beta',
            pdfUrl: 'test://book-beta.pdf',
            currentPageNum: 1,
            totalPages: 10,
            zoomLevel: 100,
            onPageChange: () => {},
            onPageLoaded,
            onZoomChange: () => {}
          })
        );
      });

      for (let i = 0; i < 50; i++) {
        if (loadCallCount > 1 && loadedDocRefs.length > 1) break;
        await act(async () => {
          await new Promise((r) => setTimeout(r, 20));
        });
      }

      const loadCountAfterBookSwitch = loadCallCount;
      const secondProxy = loadedDocRefs[1]?.pdfDoc;
      const bookAlphaDestroyedOnSwitch = destroyedDocProxies.includes(initialProxy);

      // Step F: Unmount during an in-flight load and verify resources are cleaned safely
      let inFlightTaskDestroyed = false;
      let inFlightDocDestroyed = false;

      setCustomPDFDocumentLoader(async (_source: any, options: any) => {
        loadCallCount++;
        const fakeLoadingTask: any = {
          destroy: async () => {
            inFlightTaskDestroyed = true;
          }
        };
        if (options?.onLoadingTask) {
          options.onLoadingTask(fakeLoadingTask);
        }
        await new Promise((r) => setTimeout(r, 60));
        return {
          numPages: 5,
          pdfDoc: {
            numPages: 5,
            destroy: async () => {
              inFlightDocDestroyed = true;
            }
          } as any,
          destroy: async () => {
            inFlightDocDestroyed = true;
          }
        };
      });

      // Trigger book-gamma load (load takes 60ms)
      await act(async () => {
        root.render(
          React.createElement(PDFCanvasViewer, {
            bookId: 'book-gamma',
            pdfUrl: 'test://book-gamma.pdf',
            currentPageNum: 1,
            totalPages: 5,
            zoomLevel: 100,
            onPageChange: () => {},
            onPageLoaded,
            onZoomChange: () => {}
          })
        );
      });

      // Unmount while the 60ms load is in-flight!
      await act(async () => {
        root.unmount();
      });

      // Allow the in-flight promise to settle and verify cleanup was invoked
      await act(async () => {
        await new Promise((r) => setTimeout(r, 100));
      });

      // Step G: Verify that no unhandled Promise rejections occur
      const inFlightCleanedSafely = inFlightTaskDestroyed || inFlightDocDestroyed;
      const passed =
        initialLoadCount === 1 &&
        loadCountAfter20Navs === 1 &&
        sameProxyReused &&
        loadCountAfterBookSwitch === 2 &&
        secondProxy !== initialProxy &&
        bookAlphaDestroyedOnSwitch &&
        inFlightCleanedSafely &&
        unhandledRejections.length === 0;

      details.push(
        `A & B: Mounted PDFCanvasViewer in JSDOM, initial loadPDFDocument call count = ${initialLoadCount} (expected: 1)`
      );
      details.push(
        `C & D: After 21 consecutive page navigations, loadPDFDocument call count = ${loadCountAfter20Navs} (expected: 1)`
      );
      details.push(
        `D: Verified same PDFDocumentProxy instance was continuously reused without destruction: ${sameProxyReused}`
      );
      details.push(
        `E: Changed bookId to "book-beta" -> loadPDFDocument call count = ${loadCountAfterBookSwitch} (expected: 2)`
      );
      details.push(
        `E: Confirmed Book Alpha proxy was cleanly destroyed upon book switch: ${bookAlphaDestroyedOnSwitch}`
      );
      details.push(
        `F: Unmounted component during in-flight load -> loadingTask/doc resources cleaned safely: ${inFlightCleanedSafely}`
      );
      details.push(
        `G: Total unhandled Promise rejections throughout full React lifecycle: ${unhandledRejections.length}`
      );

      results.push({
        id: 'Test A',
        name: 'Real React component integration test (mount, 21 page changes, book switch, unmount during load, zero rejections)',
        passed,
        details
      });
    } finally {
      setCustomPDFDocumentLoader(null);
    }
  }

  // ---------------------------------------------------------------------------
  // TEST B: Rapid Navigation & Stale Render Cancellation
  // ---------------------------------------------------------------------------
  {
    const details: string[] = [];
    let cancelledTasks = 0;

    const slowPdfDoc: any = {
      numPages: 30,
      cleanup: async () => {},
      destroy: async () => {},
      getPage: async (pageNum: number) => {
        return {
          pageNumber: pageNum,
          getViewport: ({ scale }: { scale: number }) => ({
            width: 600 * scale,
            height: 800 * scale,
            rawDims: { pageWidth: 600, pageHeight: 800 }
          }),
          render: () => {
            let isCancelled = false;
            let rejectFn: ((err: any) => void) | null = null;
            const promise = new Promise<void>((resolve, reject) => {
              rejectFn = reject;
              const delayMs = pageNum === 20 ? 15 : 80;
              setTimeout(() => {
                if (isCancelled) {
                  const err = new Error('Rendering cancelled');
                  err.name = 'RenderingCancelledException';
                  reject(err);
                } else {
                  resolve();
                }
              }, delayMs);
            });
            return {
              promise,
              cancel: () => {
                isCancelled = true;
                cancelledTasks++;
                if (rejectFn) {
                  const err = new Error('Rendering cancelled');
                  err.name = 'RenderingCancelledException';
                  rejectFn(err);
                }
              }
            };
          },
          getTextContent: async () => ({
            items: [{ str: `Rapid Page ${pageNum} Final Content` }]
          }),
          cleanup: () => {}
        };
      }
    };

    const canvas = createMockCanvas();
    const targetPages = [1, 5, 12, 18, 20];
    const renderPromises: Promise<any>[] = [];
    for (const p of targetPages) {
      renderPromises.push(renderPDFPageToCanvas(slowPdfDoc, p, canvas, 1.0, null));
      await new Promise((r) => setTimeout(r, 5));
    }

    const outcomes = await Promise.all(renderPromises);
    const finalOutcome = outcomes[outcomes.length - 1];
    const earlierCancelledCount = outcomes.slice(0, -1).filter((o) => o.cancelled).length;

    const passed =
      finalOutcome.cancelled === false &&
      finalOutcome.pageText === 'Rapid Page 20 Final Content' &&
      earlierCancelledCount === targetPages.length - 1 &&
      cancelledTasks >= 1 &&
      unhandledRejections.length === 0;

    details.push(`Rapid navigation sequence: ${targetPages.join(' -> ')}`);
    details.push(`Superseded renders marked cancelled: ${earlierCancelledCount}/${targetPages.length - 1}`);
    details.push(`Active PDF.js RenderTask.cancel() invocations: ${cancelledTasks}`);
    details.push(`Final displayed page text: "${finalOutcome.pageText}"`);
    details.push(`Unhandled promise rejections: ${unhandledRejections.length}`);

    results.push({
      id: 'Test B',
      name: 'Rapid page navigation cancels stale renders and displays latest page',
      passed,
      details
    });
  }

  // ---------------------------------------------------------------------------
  // TEST C: Book Switching & Resource Cleanup
  // ---------------------------------------------------------------------------
  {
    const details: string[] = [];
    const bookABytes = await generateMultiPageTestPdf(5, 'BookA');
    const bookBBytes = await generateMultiPageTestPdf(8, 'BookB');

    const docA = await loadPDFDocument(bookABytes);
    const pageA1Text = await extractPDFPageText(docA.pdfDoc, 1);

    let bookADestroyed = false;
    const origDestroyA = docA.pdfDoc.destroy.bind(docA.pdfDoc);
    docA.pdfDoc.destroy = async () => {
      bookADestroyed = true;
      return origDestroyA();
    };

    // Switch from Book A to Book B: destroy Book A and load Book B
    await docA.destroy();
    const docB = await loadPDFDocument(bookBBytes);
    const pageB1Text = await extractPDFPageText(docB.pdfDoc, 1);
    const pageB5Text = await extractPDFPageText(docB.pdfDoc, 5);
    await docB.destroy();

    const passed =
      bookADestroyed &&
      docA.numPages === 5 &&
      docB.numPages === 8 &&
      pageA1Text.includes('BookA — PAGE_1_MARKER') &&
      pageB1Text.includes('BookB — PAGE_1_MARKER') &&
      pageB5Text.includes('BookB — PAGE_5_MARKER');

    details.push(`Book A (5 pages) loaded and rendered: "${pageA1Text.slice(0, 45)}..."`);
    details.push(`Book A PDFDocumentProxy.destroy() invoked on switch: ${bookADestroyed}`);
    details.push(`Book B (8 pages) loaded and navigated to page 5: "${pageB5Text.slice(0, 45)}..."`);

    results.push({
      id: 'Test C',
      name: 'Book switching releases Book A resources and loads/navigates Book B',
      passed,
      details
    });
  }

  // ---------------------------------------------------------------------------
  // TEST D: Strengthened Remote PDF Range Loading (GET 200 & GET 206 Assertions)
  // ---------------------------------------------------------------------------
  {
    const details: string[] = [];
    // Fixture lookup: test-fixtures/ is the canonical location (non-public,
    // never served — Phase 1 removed the fixture binary from public/); the
    // legacy public/books/ path is checked only as a fallback.
    const fixturePath = [
      path.join(process.cwd(), 'test-fixtures/demo-engineering-fixture.pdf'),
      path.join(process.cwd(), 'public/books/demo-engineering-fixture.pdf')
    ].find((p) => fs.existsSync(p));
    if (!fixturePath) {
      throw new Error('demo-engineering-fixture.pdf not found in test-fixtures/ or public/books/');
    }
    const fixtureBytes = fs.readFileSync(fixturePath);
    const totalFileSize = fixtureBytes.byteLength;

    // 1. Verify the live server's books contract.
    // FA-055 fix: this leg previously hardcoded a fixture server at
    // http://127.0.0.1:3000 and died with ECONNREFUSED when nothing
    // listened there. It now starts the REAL production server bundle
    // (dist-server/server.cjs with NODE_ENV=production — the same bundle
    // scripts/runProdSmokeCheck.mjs exercises) on a free port.
    // REM-002/003/004 RESHAPE (remediation fix 3): this leg originally
    // asserted that the production server serves /books/*.pdf ANONYMOUSLY
    // with Accept-Ranges/206 responses. That anonymous static serving was
    // itself the REM-004 defect (any uploaded PDF was publicly readable
    // at a guessable URL), so the assertion has been changed — not
    // weakened — to the corrected contract of equal or greater strength:
    //   (a) the fixture copied into public/books/ is MIGRATED OUT of the
    //       public directory at server boot into private storage under a
    //       fresh UUID key (bytes sha-verified, bare filename gone);
    //   (b) anonymous HEAD and Range GET on the old /books/<name> path
    //       both answer 404 — no static serving, no partial content;
    //   (c) Range/206 streaming itself remains proven below (leg 2)
    //       against a range-capable server, and on the real app it is
    //       preserved behind auth on the owner-only content route
    //       (res.sendFile) — asserted in
    //       scripts/runBookUploadSecurityTests.ts cases 4i/8b2.
    // The fixture's canonical home is test-fixtures/ (Phase 1: never
    // shipped), so it is copied into public/books/ only for the duration
    // of this test and always removed afterwards. The spawned server's
    // document store + uploads dir are redirected to a temp dir so the
    // boot migration leaves no residue in the project tree.
    const projectRoot = process.cwd();
    if (
      !fs.existsSync(path.join(projectRoot, 'dist-server', 'server.cjs')) ||
      !fs.existsSync(path.join(projectRoot, 'dist', 'index.html'))
    ) {
      console.log('Production bundle missing — running npm run build…');
      execFileSync('npm', ['run', 'build'], { cwd: projectRoot, stdio: 'inherit' });
    }
    const publicFixturePath = path.join(projectRoot, 'public', 'books', 'demo-engineering-fixture.pdf');
    const fixturePreExisted = fs.existsSync(publicFixturePath);
    if (!fixturePreExisted) {
      fs.mkdirSync(path.dirname(publicFixturePath), { recursive: true });
      fs.copyFileSync(fixturePath, publicFixturePath);
    }
    const removeTempFixture = () => {
      if (!fixturePreExisted) {
        try {
          fs.unlinkSync(publicFixturePath);
        } catch {
          /* already gone */
        }
      }
    };
    process.on('exit', removeTempFixture);
    const livePort: number = await new Promise((resolve, reject) => {
      const probe = net.createServer();
      probe.once('error', reject);
      probe.listen(0, '127.0.0.1', () => {
        const p = (probe.address() as { port: number }).port;
        probe.close(() => resolve(p));
      });
    });
    const cryptoForTestD = await import('node:crypto');
    const fixtureSha256 = cryptoForTestD.createHash('sha256').update(fixtureBytes).digest('hex');
    const testDStoreDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eem-testd-store-'));
    const testDUploadsDir = path.join(testDStoreDir, 'uploads');
    const prodServer: ChildProcess = spawn('node', [path.join(projectRoot, 'dist-server', 'server.cjs')], {
      cwd: projectRoot,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        PORT: String(livePort),
        USER_DOCUMENTS_STORE_PATH: path.join(testDStoreDir, 'user-documents.json'),
        BOOK_UPLOADS_DIR: testDUploadsDir
      },
      stdio: 'pipe'
    });
    prodServer.stderr?.on('data', () => {});
    process.on('exit', () => {
      try {
        prodServer.kill('SIGTERM');
      } catch {
        /* already gone */
      }
    });
    let prodServerReady = false;
    for (let i = 0; i < 90 && !prodServerReady; i++) {
      try {
        const healthRes = await fetch(`http://127.0.0.1:${livePort}/api/health`);
        prodServerReady = healthRes.ok;
      } catch {
        /* not up yet */
      }
      if (!prodServerReady) await new Promise((r) => setTimeout(r, 500));
    }
    if (!prodServerReady) {
      prodServer.kill('SIGTERM');
      removeTempFixture();
      throw new Error('Self-started production server did not become healthy on /api/health');
    }
    const liveUrl = `http://127.0.0.1:${livePort}/books/demo-engineering-fixture.pdf`;
    // REM-002/003/004: the old anonymous static path must now refuse —
    // HEAD probe and Range GET both 404 (no metadata, no partial bytes).
    const headRes = await fetch(liveUrl, { method: 'HEAD' });
    const headStatus = headRes.status;
    await headRes.arrayBuffer().catch(() => {});

    const rangeRes = await fetch(liveUrl, {
      headers: { Range: 'bytes=0-1023' }
    });
    const rangeStatus = rangeRes.status;
    const rangeBuf = await rangeRes.arrayBuffer();

    // …and the boot migration must have moved the fixture out of the
    // public directory into the (redirected) private uploads dir, under
    // a fresh key that is not the bare filename, bytes intact.
    const fixtureGoneFromPublic = !fs.existsSync(publicFixturePath);
    let migratedMatch: string | null = null;
    if (fs.existsSync(testDUploadsDir)) {
      for (const entry of fs.readdirSync(testDUploadsDir)) {
        const full = path.join(testDUploadsDir, entry);
        try {
          const bytes = fs.readFileSync(full);
          const sha = cryptoForTestD.createHash('sha256').update(bytes).digest('hex');
          if (sha === fixtureSha256) migratedMatch = entry;
        } catch {
          /* unreadable entry — ignore */
        }
      }
    }

    // 2. Instrumented server logging all HTTP methods, headers, and exact bytes transferred
    const requestLog: { method: string; range?: string; status: number; bytesSent: number }[] = [];

    const server = http.createServer((req, res) => {
      const rangeHeader = req.headers.range;
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader(
        'Access-Control-Expose-Headers',
        'Accept-Ranges, Content-Range, Content-Length, Content-Encoding'
      );

      if (req.method === 'HEAD') {
        res.statusCode = 200;
        res.setHeader('Content-Length', totalFileSize);
        requestLog.push({ method: 'HEAD', status: 200, bytesSent: 0 });
        res.end();
        return;
      }

      if (req.method === 'GET') {
        if (rangeHeader && rangeHeader.startsWith('bytes=')) {
          const [startStr, endStr] = rangeHeader.replace('bytes=', '').split('-');
          const start = parseInt(startStr, 10);
          const end = endStr ? Math.min(parseInt(endStr, 10), totalFileSize - 1) : totalFileSize - 1;
          const chunk = fixtureBytes.subarray(start, end + 1);
          res.statusCode = 206;
          res.setHeader('Content-Range', `bytes ${start}-${end}/${totalFileSize}`);
          res.setHeader('Content-Length', chunk.byteLength);
          requestLog.push({
            method: 'GET',
            range: rangeHeader,
            status: 206,
            bytesSent: chunk.byteLength
          });
          res.end(chunk);
        } else {
          // When range requests are supported and stream is disabled, PDF.js cancels stream after headers
          res.statusCode = 200;
          res.setHeader('Content-Length', totalFileSize);
          requestLog.push({ method: 'GET', status: 200, bytesSent: 0 });
          res.end();
        }
      }
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address() as { port: number };
    const instrumentedUrl = `http://127.0.0.1:${addr.port}/demo-engineering-fixture.pdf`;

    try {
      // Open remote PDF via URL streaming and extract Page 1
      const remoteDoc = await loadPDFDocument(instrumentedUrl);
      const page1Text = await extractPDFPageText(remoteDoc.pdfDoc, 1);
      await remoteDoc.destroy();

      const getRequests = requestLog.filter((r) => r.method === 'GET');
      const get206Requests = getRequests.filter((r) => r.status === 206);
      const get200Requests = getRequests.filter((r) => r.status === 200);

      // Compute total GET bytes transferred (excluding HEAD requests)
      const totalGetBytesTransferred = getRequests.reduce((sum, r) => sum + r.bytesSent, 0);
      const percentTransferred = (totalGetBytesTransferred / totalFileSize) * 100;

      // Assertions per CORRECTION 4 (leg 2) + REM-002/003/004 (leg 1):
      // 1. All GET responses recorded
      // 2. HTTP 206 partial responses were used
      // 3. Complete PDF was NOT unnecessarily downloaded in full
      // 4. HEAD responses are not counted as full-body downloads
      // 5. The production server refuses the old anonymous /books path
      //    (HEAD + Range GET both 404) and migrated the fixture out of
      //    public/ into private storage, bytes intact, key renamed.
      const passed =
        headStatus === 404 &&
        rangeStatus === 404 &&
        rangeBuf.byteLength < totalFileSize &&
        fixtureGoneFromPublic &&
        migratedMatch !== null &&
        migratedMatch !== 'demo-engineering-fixture.pdf' &&
        remoteDoc.numPages === 50 &&
        page1Text.length > 0 &&
        get206Requests.length >= 2 &&
        get200Requests.every((r) => r.bytesSent < totalFileSize) &&
        totalGetBytesTransferred < totalFileSize;

      details.push(
        `Live Express Server (REM-002/003/004): anonymous HEAD on /books/demo-engineering-fixture.pdf → HTTP ${headStatus} (static mount removed)`
      );
      details.push(
        `Live Express Server (REM-002/003/004): anonymous Range GET on the old path → HTTP ${rangeStatus}, Payload=${rangeBuf.byteLength} bytes (no partial content leaked)`
      );
      details.push(
        `Boot migration: fixture gone from public/books = ${fixtureGoneFromPublic}; migrated copy under private uploads dir as "${migratedMatch}" (sha256 match = ${migratedMatch !== null})`
      );
      details.push(
        `Recorded GET requests: ${getRequests.length} total (${get206Requests.length} HTTP 206 Partial Content, ${get200Requests.length} HTTP 200 header probe)`
      );
      details.push(
        `HTTP 206 Range requests detail: ${get206Requests.map((r) => `${r.range} -> 206 [${r.bytesSent}B]`).join(', ')}`
      );
      details.push(
        `Total bytes transferred in GET responses: ${totalGetBytesTransferred} of ${totalFileSize} bytes (${percentTransferred.toFixed(1)}% of complete file)`
      );
      details.push(
        `Full-body download avoided: ${totalGetBytesTransferred < totalFileSize} (saved ${(totalFileSize - totalGetBytesTransferred).toLocaleString()} bytes)`
      );

      results.push({
        id: 'Test D',
        name: 'Strengthened Remote PDF Range loading assertion (REM-002/003/004: anonymous /books 404 + boot migration; GET 206 partials, no full download)',
        passed,
        details
      });
    } finally {
      server.close();
      prodServer.kill('SIGTERM');
      removeTempFixture();
      try {
        fs.rmSync(testDStoreDir, { recursive: true, force: true });
      } catch {
        /* temp store cleanup is best-effort */
      }
    }
  }

  // ---------------------------------------------------------------------------
  // TEST E: Local PDF (Offline ArrayBuffer / IndexedDB Binary Source)
  // ---------------------------------------------------------------------------
  {
    const details: string[] = [];
    const localPdfBytes = await generateMultiPageTestPdf(10, 'LocalIndexedDBBook');
    const arrayBuffer = localPdfBytes.buffer.slice(
      localPdfBytes.byteOffset,
      localPdfBytes.byteOffset + localPdfBytes.byteLength
    );
    const initialByteLength = arrayBuffer.byteLength;

    const localDoc = await loadPDFDocument(arrayBuffer);
    const canvas = createMockCanvas();
    const renderP1 = await renderPDFPageToCanvas(localDoc.pdfDoc, 1, canvas, 1.0, null);
    const renderP7 = await renderPDFPageToCanvas(localDoc.pdfDoc, 7, canvas, 1.0, null);
    await localDoc.destroy();

    const passed =
      initialByteLength > 0 &&
      localDoc.numPages === 10 &&
      renderP1.pageText.includes('LocalIndexedDBBook — PAGE_1_MARKER') &&
      renderP7.pageText.includes('LocalIndexedDBBook — PAGE_7_MARKER');

    details.push(`Loaded 10-page PDF directly from ArrayBuffer (${initialByteLength} bytes)`);
    details.push(`Page 1 rendered offline: "${renderP1.pageText.slice(0, 50)}..."`);
    details.push(`Page 7 rendered offline: "${renderP7.pageText.slice(0, 50)}..."`);

    results.push({
      id: 'Test E',
      name: 'Local PDF stored as ArrayBuffer (IndexedDB offline source) loads and navigates',
      passed,
      details
    });
  }

  // ---------------------------------------------------------------------------
  // TEST F: Single-Pass Text Extraction, Search & AI Mentor Page Text (PERF-08)
  // ---------------------------------------------------------------------------
  {
    const details: string[] = [];
    const getTextContentCallsPerPage = new Map<number, number>();

    const instrumentedDoc: any = {
      numPages: 5,
      cleanup: async () => {},
      destroy: async () => {},
      getPage: async (pageNum: number) => ({
        pageNumber: pageNum,
        getViewport: ({ scale }: { scale: number }) => ({
          width: 600 * scale,
          height: 800 * scale,
          rawDims: { pageWidth: 600, pageHeight: 800 }
        }),
        render: () => ({
          promise: Promise.resolve(),
          cancel: () => {}
        }),
        getTextContent: async () => {
          getTextContentCallsPerPage.set(pageNum, (getTextContentCallsPerPage.get(pageNum) ?? 0) + 1);
          return {
            items: [
              { str: `Page ${pageNum} Operational Amplifier` },
              { str: `Gain Bandwidth Product GBWP_${pageNum}` }
            ]
          };
        },
        cleanup: () => {}
      })
    };

    const canvas = createMockCanvas();
    const textLayerDiv = createMockTextLayerContainer();

    // 1. Render Page 2 (populates TextLayer and returns pageText for AI Mentor)
    const renderP2 = await renderPDFPageToCanvas(instrumentedDoc, 2, canvas, 1.0, textLayerDiv);
    // 2. Call extractPDFPageText(doc, 2) for AI Mentor / caller — should hit single-page cache!
    const aiMentorTextP2 = await extractPDFPageText(instrumentedDoc, 2);
    // 3. Re-render Page 2 at 125% zoom — should also reuse cached textContent for Page 2!
    const zoomRenderP2 = await renderPDFPageToCanvas(instrumentedDoc, 2, canvas, 1.25, textLayerDiv);

    const page2ExtractionsBeforePageChange = getTextContentCallsPerPage.get(2) ?? 0;

    // 4. Navigate to Page 3 — confirms Page 2 text does not bleed into Page 3 and cache updates to Page 3
    const renderP3 = await renderPDFPageToCanvas(instrumentedDoc, 3, canvas, 1.0, textLayerDiv);

    // 5. Run full-document search across all 5 pages
    const searchMatches = await searchPDFDocument(instrumentedDoc, 'GBWP_4');

    clearPDFDocumentCache(instrumentedDoc);

    const passed =
      page2ExtractionsBeforePageChange === 1 &&
      renderP2.pageText === 'Page 2 Operational Amplifier Gain Bandwidth Product GBWP_2' &&
      aiMentorTextP2 === renderP2.pageText &&
      zoomRenderP2.pageText === renderP2.pageText &&
      renderP3.pageText === 'Page 3 Operational Amplifier Gain Bandwidth Product GBWP_3' &&
      searchMatches.length === 1 &&
      searchMatches[0].pageNumber === 4;

    details.push(
      `page.getTextContent() calls on Page 2 across initial render + AI Mentor text read + zoom re-render: ${page2ExtractionsBeforePageChange} (expected: 1)`
    );
    details.push(`Page 2 extracted text: "${renderP2.pageText}"`);
    details.push(`Page 3 extracted text after navigation (no stale text): "${renderP3.pageText}"`);
    details.push(
      `Document search for "GBWP_4" matched page ${searchMatches[0]?.pageNumber} with snippet "${searchMatches[0]?.matchSnippet}"`
    );

    results.push({
      id: 'Test F',
      name: 'Single-pass page text extraction, zoom cache reuse, search, and no stale text (PERF-08)',
      passed,
      details
    });
  }

  // Print summary
  let allPassed = true;
  for (const r of results) {
    console.log(`[${r.passed ? 'PASS' : 'FAIL'}] ${r.id}: ${r.name}`);
    for (const d of r.details) {
      console.log(`       • ${d}`);
    }
    console.log('');
    if (!r.passed) allPassed = false;
  }

  if (!allPassed) {
    console.error('One or more Release 1 verification tests failed.');
    process.exit(1);
  }
  console.log('ALL RELEASE 1 TESTS (Tests A, B, C, D, E, F) PASSED.');
}

runTests().catch((err) => {
  console.error('Fatal error in Release 1 test suite:', err);
  process.exit(1);
});
