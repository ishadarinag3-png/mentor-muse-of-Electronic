import * as pdfjsLib from 'pdfjs-dist';

// Configure worker for pdfjs in browser and Node/JSDOM test environments
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  if (typeof process !== 'undefined' && process.versions?.node) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `file://${process.cwd()}/node_modules/pdfjs-dist/build/pdf.worker.mjs`;
  } else {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.mjs',
      import.meta.url
    ).toString();
  }
}

export const DEFAULT_PDF_RANGE_CHUNK_SIZE = 16384;

export interface LoadPDFDocumentOptions {
  rangeChunkSize?: number;
  disableAutoFetch?: boolean;
  disableStream?: boolean;
  withCredentials?: boolean;
  httpHeaders?: Record<string, string>;
  onLoadingTask?: (task: pdfjsLib.PDFDocumentLoadingTask) => void;
}

export interface PDFDocumentRef {
  numPages: number;
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  loadingTask?: pdfjsLib.PDFDocumentLoadingTask;
  destroy: () => Promise<void>;
}

/** The exact TextContent type pdf.js returns from page.getTextContent(). */
type PdfTextContent = Awaited<ReturnType<pdfjsLib.PDFPageProxy['getTextContent']>>;

interface SinglePageTextCacheEntry {
  pageNumber: number;
  textContent: PdfTextContent;
  pageText: string;
}

/**
 * Caches at most ONE page's extracted textContent and normalized plain text per PDFDocumentProxy.
 * Automatically released when navigating to another page or when the document is destroyed/GC'd.
 */
const singlePageTextCache = new WeakMap<pdfjsLib.PDFDocumentProxy, SinglePageTextCacheEntry>();

/**
 * Explicitly clears any cached active-page text for a PDFDocumentProxy.
 */
export function clearPDFDocumentCache(pdfDoc?: pdfjsLib.PDFDocumentProxy | null): void {
  if (pdfDoc) {
    singlePageTextCache.delete(pdfDoc);
  }
}

/**
 * Converts a PDF.js TextContent structure into normalized plain text in a single pass.
 */
export function formatTextContentToPlainText(
  textContent: { items?: unknown } | null | undefined
): string {
  if (!textContent || !Array.isArray(textContent.items)) {
    return '';
  }
  return textContent.items
    .map((item: unknown) => {
      const str = (item as { str?: unknown } | null | undefined)?.str;
      return str ? String(str) : '';
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Internal helper that returns the cached single-page text data if pageNumber matches,
 * or extracts it once via page.getTextContent() and updates the single-page cache.
 */
async function getOrExtractPageTextData(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  existingPage?: pdfjsLib.PDFPageProxy
): Promise<SinglePageTextCacheEntry> {
  const cached = singlePageTextCache.get(pdfDoc);
  if (cached && cached.pageNumber === pageNumber) {
    return cached;
  }

  const page = existingPage ?? (await pdfDoc.getPage(pageNumber));
  const textContent = await page.getTextContent();
  const pageText = formatTextContentToPlainText(textContent);

  const entry: SinglePageTextCacheEntry = {
    pageNumber,
    textContent,
    pageText
  };
  singlePageTextCache.set(pdfDoc, entry);
  return entry;
}

/**
 * Load a PDF document from an ArrayBuffer, Uint8Array, or URL string.
 * - For URL strings: configures PDF.js to use HTTP Range requests (206 Partial Content)
 *   when supported by the server, falling back automatically to standard HTTP streaming.
 * - For ArrayBuffer / Uint8Array (e.g. IndexedDB offline PDFs): passes binary data directly
 *   without duplicating the buffer.
 */
export type LoadPDFDocumentFn = (
  source: ArrayBuffer | Uint8Array | string,
  options?: LoadPDFDocumentOptions
) => Promise<PDFDocumentRef>;

let customPDFLoader: LoadPDFDocumentFn | null = null;

export function setCustomPDFDocumentLoader(loader: LoadPDFDocumentFn | null): void {
  customPDFLoader = loader;
}

export async function loadPDFDocument(
  source: ArrayBuffer | Uint8Array | string,
  options?: LoadPDFDocumentOptions
): Promise<PDFDocumentRef> {
  if (customPDFLoader) {
    return customPDFLoader(source, options);
  }

  const docInitParams =
    typeof source === 'string'
      ? {
          url: source,
          rangeChunkSize: options?.rangeChunkSize ?? DEFAULT_PDF_RANGE_CHUNK_SIZE,
          disableAutoFetch: options?.disableAutoFetch ?? true,
          disableStream: options?.disableStream ?? true,
          verbosity: 0,
          ...(options?.withCredentials !== undefined ? { withCredentials: options.withCredentials } : {}),
          ...(options?.httpHeaders ? { httpHeaders: options.httpHeaders } : {})
        }
      : {
          data: source instanceof Uint8Array ? source : new Uint8Array(source),
          verbosity: 0
        };

  const loadingTask = pdfjsLib.getDocument(docInitParams);
  if (options?.onLoadingTask) {
    options.onLoadingTask(loadingTask);
  }

  const pdfDoc = await loadingTask.promise;

  let destroyPromise: Promise<void> | null = null;
  const destroy = (): Promise<void> => {
    if (destroyPromise) {
      return destroyPromise;
    }

    destroyPromise = (async () => {
      clearPDFDocumentCache(pdfDoc);
      try {
        if (typeof pdfDoc.destroy === 'function') {
          await pdfDoc.destroy();
        } else if (typeof loadingTask.destroy === 'function') {
          await loadingTask.destroy();
        }
      } catch {
        // Absorb any worker-shutdown or abort errors without unhandled rejections
      }
    })();

    return destroyPromise;
  };

  return {
    numPages: pdfDoc.numPages,
    pdfDoc,
    loadingTask,
    destroy
  };
}

interface ActiveCanvasRender {
  generation: number;
  task: pdfjsLib.RenderTask;
  promise: Promise<void>;
  textLayer?: { cancel?: () => void } | null;
  page?: pdfjsLib.PDFPageProxy | null;
}

const activeRenderTasks = new WeakMap<HTMLCanvasElement, ActiveCanvasRender>();
const canvasRenderGenerations = new WeakMap<HTMLCanvasElement, number>();

function nextCanvasGeneration(canvas: HTMLCanvasElement): number {
  const next = (canvasRenderGenerations.get(canvas) ?? 0) + 1;
  canvasRenderGenerations.set(canvas, next);
  return next;
}

function getCanvasGeneration(canvas: HTMLCanvasElement): number {
  return canvasRenderGenerations.get(canvas) ?? 0;
}

/**
 * Cancel any ongoing render task and text layer on a canvas and await its completion
 */
export async function cancelCanvasRender(canvas: HTMLCanvasElement): Promise<void> {
  nextCanvasGeneration(canvas);
  const active = activeRenderTasks.get(canvas);
  if (active) {
    try {
      if (active.textLayer && typeof active.textLayer.cancel === 'function') {
        active.textLayer.cancel();
      }
      if (active.task && typeof active.task.cancel === 'function') {
        active.task.cancel();
      }
      // Wait for the render task to complete cancellation so the canvas context is freed
      await active.promise.catch(() => {});
    } catch {
      // Ignore cancellation error
    } finally {
      if (activeRenderTasks.get(canvas) === active) {
        activeRenderTasks.delete(canvas);
      }
    }
  }
}

export interface RenderPDFPageResult {
  width: number;
  height: number;
  page?: pdfjsLib.PDFPageProxy;
  viewport?: pdfjsLib.PageViewport;
  pageText: string;
  cancelled?: boolean;
}

/**
 * True when a caught PDF.js error is a render-cancellation (the expected
 * outcome of navigating away mid-render), as opposed to a real failure.
 */
function isRenderCancelledError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { name?: unknown; message?: unknown };
  return (
    e.name === 'RenderingCancelledException' ||
    (typeof e.message === 'string' && e.message.includes('cancelled'))
  );
}

/**
 * Render a specific PDF page onto an HTML5 Canvas element and populate its TextLayer
 * in a single text-extraction pass (PERF-08).
 */
export async function renderPDFPageToCanvas(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale: number = 1.0,
  textLayerContainer?: HTMLElement | null
): Promise<RenderPDFPageResult> {
  if (pageNumber < 1 || pageNumber > pdfDoc.numPages) {
    throw new Error(`Invalid page number ${pageNumber}. PDF has ${pdfDoc.numPages} pages.`);
  }

  // Cancel any existing render operation on this canvas and await its completion
  await cancelCanvasRender(canvas);
  const renderGeneration = nextCanvasGeneration(canvas);

  const page = await pdfDoc.getPage(pageNumber);
  if (getCanvasGeneration(canvas) !== renderGeneration) {
    return { width: 0, height: 0, page, pageText: '', cancelled: true };
  }

  const viewport = page.getViewport({ scale });

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get 2d context for canvas');

  // Clear previous renders
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const renderContext = {
    canvasContext: ctx,
    viewport
  };

  const renderTask = page.render(renderContext);
  const activeEntry: ActiveCanvasRender = {
    generation: renderGeneration,
    task: renderTask,
    promise: renderTask.promise,
    textLayer: null,
    page
  };
  activeRenderTasks.set(canvas, activeEntry);

  try {
    await renderTask.promise;

    if (getCanvasGeneration(canvas) !== renderGeneration) {
      return {
        width: viewport.width,
        height: viewport.height,
        page,
        viewport,
        pageText: '',
        cancelled: true
      };
    }

    // Extract or reuse single-page textContent ONCE for both TextLayer and AI Mentor/search (PERF-08)
    let pageText = '';
    try {
      const textData = await getOrExtractPageTextData(pdfDoc, pageNumber, page);
      pageText = textData.pageText;

      if (getCanvasGeneration(canvas) !== renderGeneration) {
        return {
          width: viewport.width,
          height: viewport.height,
          page,
          viewport,
          pageText,
          cancelled: true
        };
      }

      // Render Text Layer directly over canvas if container is provided
      if (textLayerContainer) {
        textLayerContainer.replaceChildren();
        textLayerContainer.style.width = `${viewport.width}px`;
        textLayerContainer.style.height = `${viewport.height}px`;

        try {
          const textLayer = new pdfjsLib.TextLayer({
            textContentSource: textData.textContent,
            container: textLayerContainer,
            viewport
          });
          activeEntry.textLayer = textLayer;
          await textLayer.render();
        } catch (textErr: unknown) {
          if (!isRenderCancelledError(textErr)) {
            console.warn('TextLayer rendering warning:', textErr);
          }
        }
      }
    } catch (extractErr: unknown) {
      if (!isRenderCancelledError(extractErr)) {
        console.warn(`Error extracting text during page ${pageNumber} render:`, extractErr);
      }
    }

    return {
      width: viewport.width,
      height: viewport.height,
      page,
      viewport,
      pageText,
      cancelled: getCanvasGeneration(canvas) !== renderGeneration
    };
  } catch (err: unknown) {
    if (isRenderCancelledError(err)) {
      return {
        width: viewport.width,
        height: viewport.height,
        page,
        viewport,
        pageText: '',
        cancelled: true
      };
    }
    throw err;
  } finally {
    const current = activeRenderTasks.get(canvas);
    if (current === activeEntry) {
      activeRenderTasks.delete(canvas);
    }
  }
}

/**
 * Extract raw text content from a specific page of a PDF document.
 * Reuses the single active page cache if already extracted during rendering (PERF-08).
 */
export async function extractPDFPageText(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number
): Promise<string> {
  if (pageNumber < 1 || pageNumber > pdfDoc.numPages) {
    return '';
  }

  try {
    const textData = await getOrExtractPageTextData(pdfDoc, pageNumber);
    return textData.pageText;
  } catch (err) {
    console.warn(`Error extracting text from page ${pageNumber}:`, err);
    return '';
  }
}

/**
 * Search for a text query across all pages in a PDF document.
 * Reuses the active page's cached text if available and cleans up non-active page resources
 * so searching a textbook does not retain all pages' text in memory.
 */
export async function searchPDFDocument(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  query: string
): Promise<{ pageNumber: number; matchSnippet: string }[]> {
  const results: { pageNumber: number; matchSnippet: string }[] = [];
  const q = query.toLowerCase().trim();
  if (!q) return results;

  const activeCached = singlePageTextCache.get(pdfDoc);

  for (let p = 1; p <= pdfDoc.numPages; p++) {
    let text = '';
    if (activeCached && activeCached.pageNumber === p) {
      text = activeCached.pageText;
    } else {
      try {
        const page = await pdfDoc.getPage(p);
        const textContent = await page.getTextContent();
        text = formatTextContentToPlainText(textContent);
        try {
          page.cleanup();
        } catch {
          // ignore cleanup warnings
        }
      } catch (err) {
        console.warn(`Error searching page ${p}:`, err);
      }
    }

    const lowerText = text.toLowerCase();
    const matchIndex = lowerText.indexOf(q);

    if (matchIndex !== -1) {
      const start = Math.max(0, matchIndex - 40);
      const end = Math.min(text.length, matchIndex + q.length + 60);
      const snippet = (start > 0 ? '...' : '') + text.substring(start, end) + (end < text.length ? '...' : '');
      results.push({
        pageNumber: p,
        matchSnippet: snippet
      });
    }
  }

  return results;
}
