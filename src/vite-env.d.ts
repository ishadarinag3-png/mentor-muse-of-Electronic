/// <reference types="vite/client" />
/** Injected by Vite `define` in vite.config.ts (same value as the SW cacheId revision). */
declare const __BUILD_REVISION__: string;
declare module '*?url' {
  const src: string;
  export default src;
}
