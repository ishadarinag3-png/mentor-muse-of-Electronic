import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://127.0.0.1:3000'
});

(globalThis as any).window = dom.window;
(globalThis as any).document = dom.window.document;
Object.defineProperty(globalThis, 'navigator', {
  value: dom.window.navigator,
  configurable: true,
  writable: true
});
(globalThis as any).HTMLElement = dom.window.HTMLElement;
(globalThis as any).HTMLCanvasElement = dom.window.HTMLCanvasElement;
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const raf = (cb: any) => setTimeout(cb, 0) as any;
const caf = (id: any) => clearTimeout(id);
(dom.window as any).requestAnimationFrame = raf;
(dom.window as any).cancelAnimationFrame = caf;
(globalThis as any).requestAnimationFrame = raf;
(globalThis as any).cancelAnimationFrame = caf;

// Polyfill Path2D for PDF.js canvas graphics in Node.js
if (typeof (globalThis as any).Path2D === 'undefined') {
  (globalThis as any).Path2D = class Path2D {
    addPath() {}
    closePath() {}
    moveTo() {}
    lineTo() {}
    bezierCurveTo() {}
    quadraticCurveTo() {}
    arc() {}
    arcTo() {}
    ellipse() {}
    rect() {}
  };
}

const persistentContexts = new WeakMap<HTMLCanvasElement, any>();

function createMockContext(canvas: HTMLCanvasElement): any {
  const baseCtx: Record<string, any> = {
    canvas,
    clearRect: () => {},
    fillRect: () => {},
    strokeRect: () => {},
    drawImage: () => {},
    save: () => {},
    restore: () => {},
    translate: () => {},
    scale: () => {},
    rotate: () => {},
    transform: () => {},
    setTransform: () => {},
    resetTransform: () => {},
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    beginPath: () => {},
    closePath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    rect: () => {},
    clip: () => {},
    stroke: () => {},
    fill: () => {},
    fillText: () => {},
    strokeText: () => {},
    measureText: () => ({ width: 10 }),
    createImageData: (w = 1, h = 1) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    getImageData: (_x = 0, _y = 0, w = 1, h = 1) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: () => {}
  };

  return new Proxy(baseCtx, {
    get(target, prop: string) {
      if (prop in target) return target[prop];
      return () => {};
    },
    set(target, prop: string, value) {
      target[prop] = value;
      return true;
    }
  });
}

dom.window.HTMLCanvasElement.prototype.getContext = function (type: string) {
  if (type === '2d') {
    if (!persistentContexts.has(this)) {
      persistentContexts.set(this, createMockContext(this));
    }
    return persistentContexts.get(this);
  }
  return null;
};

export { dom };
