// src/lib/themeService.ts
// Manages Theme Mode ('dark' | 'light' | 'knight'), the Theme Preference
// (a concrete mode, or 'system' = follow the OS colour scheme), document root
// data-theme attribute, Screen Adjustment Scale, and Touch-Lock Stabilization
// persisted in localStorage.

export type ThemeMode = 'dark' | 'knight' | 'light';
export type ThemePreference = ThemeMode | 'system';
export type ScreenScaleMode = 'compact' | 'standard' | 'comfortable' | 'wide';

export interface DisplayPreferences {
  theme: ThemeMode;
  themePreference: ThemePreference;
  screenScale: ScreenScaleMode;
  touchLock: boolean;
}

export const THEME_STORAGE_KEY = 'elec_app_theme_mode';
export const THEME_PREFERENCE_STORAGE_KEY = 'elec_app_theme_preference';

export const STORAGE_KEYS = {
  THEME: THEME_STORAGE_KEY,
  PREFERENCE: THEME_PREFERENCE_STORAGE_KEY,
  SCREEN_SCALE: 'elec_screen_scale_mode',
  TOUCH_LOCK: 'elec_touch_lock_enabled',
} as const;

export interface ThemeOptionMeta {
  id: ThemeMode;
  label: string;
  shortLabel: string;
  badge: string;
  description: string;
  swatches: {
    canvas: string;
    surface: string;
    accent: string;
    text: string;
  };
}

export const THEME_OPTIONS: ThemeOptionMeta[] = [
  {
    id: 'dark',
    label: 'Dark Mode',
    shortLabel: 'Dark',
    badge: 'Slate Lab',
    description: 'Deep slate laboratory interface optimized for general engineering work.',
    swatches: {
      canvas: '#020617',
      surface: '#0f172a',
      accent: '#f59e0b',
      text: '#f8fafc',
    },
  },
  {
    id: 'knight',
    label: 'Knight Mode',
    shortLabel: 'Knight',
    badge: 'Amber-Obsidian',
    description: 'Warm amber-obsidian low-blue-light night shield for extended late-night study.',
    swatches: {
      canvas: '#050402',
      surface: '#1c140c',
      accent: '#f59e0b',
      text: '#fff8eb',
    },
  },
  {
    id: 'light',
    label: 'Textbook Paper',
    shortLabel: 'Paper',
    badge: 'Paper & Circuit',
    description: 'Warm textbook paper with PCB-green and copper accents, serif reading type, and a signal colour per section. The default look.',
    swatches: {
      canvas: '#faf7f0',
      surface: '#ffffff',
      accent: '#b85c28',
      text: '#1c1917',
    },
  },
];

export const SCREEN_SCALE_OPTIONS: {
  id: ScreenScaleMode;
  label: string;
  zoomPercent: string;
  description: string;
}[] = [
  {
    id: 'compact',
    label: 'Compact',
    zoomPercent: '92%',
    description: 'Higher information density for smaller laptop or mobile screens.',
  },
  {
    id: 'standard',
    label: 'Standard',
    zoomPercent: '100%',
    description: 'Balanced proportions across desktop, tablet, and mobile viewports.',
  },
  {
    id: 'comfortable',
    label: 'Large Text',
    zoomPercent: '108%',
    description: 'Enlarged typography and controls for effortless reading.',
  },
  {
    id: 'wide',
    label: 'Full Canvas',
    zoomPercent: 'Wide',
    description: 'Expands workspace containers to utilize full monitor width.',
  },
];

export function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === 'dark' || value === 'knight' || value === 'light';
}

export function getStoredThemeMode(): ThemeMode {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'light';
    const raw = window.localStorage.getItem(STORAGE_KEYS.THEME);
    if (isValidThemeMode(raw)) {
      return raw;
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export const getThemeMode = getStoredThemeMode;

/**
 * The stored theme *preference*: a concrete ThemeMode, or 'system' when the
 * user asked the app to follow the OS colour scheme. When no preference has
 * ever been stored, it falls back to the stored concrete theme mode — so
 * existing users keep exactly the behaviour they had before 'system' existed.
 */
export function getStoredThemePreference(): ThemePreference {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEYS.PREFERENCE);
      if (raw === 'system' || isValidThemeMode(raw)) {
        return raw;
      }
    }
  } catch {
    // ignore storage errors
  }
  return getStoredThemeMode();
}

/** The theme implied by the OS colour scheme ('dark' when the OS is dark). */
export function getSystemThemeMode(): ThemeMode {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  } catch {
    // ignore — fall through to the default
  }
  return 'light';
}

export function resolveThemePreference(preference: ThemePreference): ThemeMode {
  return preference === 'system' ? getSystemThemeMode() : preference;
}

let systemThemeListenerRegistered = false;

/**
 * While the preference is 'system', keep the applied theme in step with the
 * OS colour scheme as it changes (e.g. the OS switching to dark at sunset).
 */
export function ensureSystemThemeListener(): void {
  if (systemThemeListenerRegistered) return;
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
  systemThemeListenerRegistered = true;
  try {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      if (getStoredThemePreference() !== 'system') return;
      const prefs = getDisplayPreferences();
      applyDisplayPreferencesToDOM(prefs);
      window.dispatchEvent(new CustomEvent('ee-display-prefs-change', { detail: prefs }));
    };
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', handler);
    } else if (typeof (mql as unknown as { addListener?: unknown }).addListener === 'function') {
      (mql as unknown as { addListener: (cb: () => void) => void }).addListener(handler);
    }
  } catch {
    // ignore — system following is best-effort
  }
}

export function getStoredScreenScale(): ScreenScaleMode {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'standard';
    const raw = window.localStorage.getItem(STORAGE_KEYS.SCREEN_SCALE);
    if (raw === 'compact' || raw === 'standard' || raw === 'comfortable' || raw === 'wide') {
      return raw;
    }
    return 'standard';
  } catch {
    return 'standard';
  }
}

export function getStoredTouchLock(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    const raw = window.localStorage.getItem(STORAGE_KEYS.TOUCH_LOCK);
    if (raw === null) return true; // Enabled by default so screen never shifts with finger
    return raw === 'true';
  } catch {
    return true;
  }
}

export function getDisplayPreferences(): DisplayPreferences {
  const themePreference = getStoredThemePreference();
  return {
    // The *effective* theme: when the preference is 'system', this is the
    // theme the OS colour scheme currently resolves to.
    theme: themePreference === 'system' ? getSystemThemeMode() : getStoredThemeMode(),
    themePreference,
    screenScale: getStoredScreenScale(),
    touchLock: getStoredTouchLock(),
  };
}

export function applyThemeToDocumentRoot(theme: ThemeMode): void {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.dataset.theme = theme;
  root.classList.remove('theme-dark', 'theme-knight', 'theme-light', 'dark');
  root.classList.add(`theme-${theme}`);
  if (theme === 'dark' || theme === 'knight') {
    root.classList.add('dark');
  }
}

export function applyDisplayPreferencesToDOM(prefs: DisplayPreferences): void {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const root = document.documentElement;

  applyThemeToDocumentRoot(prefs.theme);
  root.setAttribute('data-screen-scale', prefs.screenScale);
  root.setAttribute('data-touch-lock', prefs.touchLock ? 'true' : 'false');
}

export function setThemeMode(theme: ThemeMode): DisplayPreferences {
  const validatedTheme: ThemeMode = isValidThemeMode(theme) ? theme : 'light';
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEYS.THEME, validatedTheme);
      // An explicit concrete choice replaces any 'system' preference, so the
      // stored preference and the applied theme can never disagree.
      window.localStorage.setItem(STORAGE_KEYS.PREFERENCE, validatedTheme);
    }
  } catch {
    // ignore storage errors
  }
  const prefs = getDisplayPreferences();
  prefs.theme = validatedTheme;
  applyDisplayPreferencesToDOM(prefs);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ee-display-prefs-change', { detail: prefs }));
  }
  return prefs;
}

/**
 * Set the theme *preference*: a concrete mode, or 'system' to follow the OS
 * colour scheme live. The resolved concrete theme is applied (and kept in
 * the legacy THEME key) so every existing consumer keeps working unchanged.
 */
export function setThemePreference(preference: ThemePreference): DisplayPreferences {
  const validated: ThemePreference =
    preference === 'system' || isValidThemeMode(preference) ? preference : 'light';
  ensureSystemThemeListener();
  // Applies + persists the resolved concrete theme (this also writes the
  // preference key with that concrete value)…
  const prefs = setThemeMode(resolveThemePreference(validated));
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      // …so restore the preference the user actually asked for.
      window.localStorage.setItem(STORAGE_KEYS.PREFERENCE, validated);
    }
  } catch {
    // ignore storage errors
  }
  const finalPrefs = getDisplayPreferences();
  finalPrefs.theme = prefs.theme;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ee-display-prefs-change', { detail: finalPrefs }));
  }
  return finalPrefs;
}

export function cycleThemeMode(current?: ThemeMode): ThemeMode {
  const active = current || getStoredThemeMode();
  const order: ThemeMode[] = ['light', 'dark', 'knight'];
  const next = order[(order.indexOf(active) + 1) % order.length];
  setThemeMode(next);
  return next;
}

export function setScreenScaleMode(scale: ScreenScaleMode): DisplayPreferences {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEYS.SCREEN_SCALE, scale);
    }
  } catch {
    // ignore
  }
  const prefs = getDisplayPreferences();
  prefs.screenScale = scale;
  applyDisplayPreferencesToDOM(prefs);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ee-display-prefs-change', { detail: prefs }));
  }
  return prefs;
}

export function setTouchLockEnabled(enabled: boolean): DisplayPreferences {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEYS.TOUCH_LOCK, String(enabled));
    }
  } catch {
    // ignore
  }
  const prefs = getDisplayPreferences();
  prefs.touchLock = enabled;
  applyDisplayPreferencesToDOM(prefs);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ee-display-prefs-change', { detail: prefs }));
  }
  return prefs;
}

// Initialize document root attributes immediately when loaded in a browser/DOM environment
if (typeof document !== 'undefined' && document.documentElement) {
  applyDisplayPreferencesToDOM(getDisplayPreferences());
  ensureSystemThemeListener();
}
