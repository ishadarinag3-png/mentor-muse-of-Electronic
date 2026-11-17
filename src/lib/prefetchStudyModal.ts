/**
 * FA-079: warm the lazy FullScreenStudyModal chunk before the learner
 * clicks. The reader is a React.lazy chunk in App.tsx, so a cold first
 * open paid the full chunk download after the click. Lesson buttons/cards
 * call this on hover/touchstart; the dynamic import resolves to the same
 * module (and therefore the same chunk) as App's React.lazy import, so
 * the click that follows mounts from cache. Fire-and-forget: a failed
 * prefetch simply leaves the click to load the chunk as before, and a
 * later hover may retry.
 */
let prefetchStarted = false;

export function prefetchStudyModal(): void {
  if (prefetchStarted) return;
  prefetchStarted = true;
  import('../components/study/FullScreenStudyModal').catch(() => {
    prefetchStarted = false;
  });
}
