/**
 * Build revision displayed in the SidePanel About overlay.
 *
 * The value is injected at build time by Vite's `define` in vite.config.ts,
 * from the very same `CURRICULUM_REVISION` constant that names the
 * service-worker cache (`eem-pwa-<revision>`) and the curriculum runtime
 * caches. Because both come from one constant in one config evaluation, the
 * stamp a learner reads in the About overlay always identifies the exact
 * build their browser is running — it cannot drift from the SW cache name.
 *
 * Outside a Vite build (e.g. a Node-run test importing this module) the
 * define is absent and the stamp falls back to 'dev'.
 */
export const BUILD_REVISION: string =
  typeof __BUILD_REVISION__ === 'string' && __BUILD_REVISION__ ? __BUILD_REVISION__ : 'dev';
