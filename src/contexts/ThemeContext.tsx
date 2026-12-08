import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

// ─── Theme color presets ───
export type ThemeColorId =
  | 'sakura' | 'ocean' | 'lavender' | 'mint' | 'sunset'
  | 'berry' | 'coral' | 'sky' | 'rose' | 'teal';
export type ThemeMode = 'system' | 'light' | 'dark';

export const THEME_MODE_KEY = 'hrt-theme-mode';

const isThemeMode = (value: string | null): value is ThemeMode =>
  value === 'system' || value === 'light' || value === 'dark';

export interface MD3Palette {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  surface: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  error: string;
  errorContainer: string;
  onErrorContainer: string;
}

interface ColorScale {
  50: string; 100: string; 200: string; 300: string;
  400: string; 500: string; 600: string;
}

interface ThemePreset {
  zh: string;
  en: string;
  colors: ColorScale;
  md3: { light: MD3Palette; dark: MD3Palette };
}

const makeMd3Pair = (
  p: {
    primaryL: string; pContL: string; onPContL: string;
    primaryD: string; onPD: string; pContD: string; onPContD: string;
    secL: string; secContL: string; onSecContL: string;
    secD: string; onSecD: string; secContD: string; onSecContD: string;
    terL: string; terContL: string; onTerContL: string;
    terD: string; terContD: string; onTerContD: string;
    surfL: string; surfLowL: string; surfMidL: string; surfHighL: string; surfHighestL: string;
    onSurfL: string; onSurfVarL: string; outL: string; outVarL: string;
    surfD: string; surfLowestD: string; surfLowD: string; surfMidD: string; surfHighD: string; surfHighestD: string;
    onSurfD: string; onSurfVarD: string; outD: string; outVarD: string;
  }
): { light: MD3Palette; dark: MD3Palette } => ({
  light: {
    primary: p.primaryL,
    onPrimary: '#FFFFFF',
    primaryContainer: p.pContL,
    onPrimaryContainer: p.onPContL,
    secondary: p.secL,
    onSecondary: '#FFFFFF',
    secondaryContainer: p.secContL,
    onSecondaryContainer: p.onSecContL,
    tertiary: p.terL,
    tertiaryContainer: p.terContL,
    onTertiaryContainer: p.onTerContL,
    surface: p.surfL,
    surfaceContainerLowest: '#FFFFFF',
    surfaceContainerLow: p.surfLowL,
    surfaceContainer: p.surfMidL,
    surfaceContainerHigh: p.surfHighL,
    surfaceContainerHighest: p.surfHighestL,
    onSurface: p.onSurfL,
    onSurfaceVariant: p.onSurfVarL,
    outline: p.outL,
    outlineVariant: p.outVarL,
    error: '#BA1A1A',
    errorContainer: '#FFDAD6',
    onErrorContainer: '#410002',
  },
  dark: {
    primary: p.primaryD,
    onPrimary: p.onPD,
    primaryContainer: p.pContD,
    onPrimaryContainer: p.onPContD,
    secondary: p.secD,
    onSecondary: p.onSecD,
    secondaryContainer: p.secContD,
    onSecondaryContainer: p.onSecContD,
    tertiary: p.terD,
    tertiaryContainer: p.terContD,
    onTertiaryContainer: p.onTerContD,
    surface: p.surfD,
    surfaceContainerLowest: p.surfLowestD,
    surfaceContainerLow: p.surfLowD,
    surfaceContainer: p.surfMidD,
    surfaceContainerHigh: p.surfHighD,
    surfaceContainerHighest: p.surfHighestD,
    onSurface: p.onSurfD,
    onSurfaceVariant: p.onSurfVarD,
    outline: p.outD,
    outlineVariant: p.outVarD,
    error: '#FFB4AB',
    errorContainer: '#93000A',
    onErrorContainer: '#FFDAD6',
  },
});

const ROSE_NEUTRALS = {
  secL: '#75565D', secContL: '#FFD9E1', onSecContL: '#2B151B',
  secD: '#E4BDC4', onSecD: '#432930', secContD: '#5C3F46', onSecContD: '#FFD9E1',
  terL: '#7B5733', terContL: '#FFDCBE', onTerContL: '#2D1600',
  terD: '#EEBE92', terContD: '#61401E', onTerContD: '#FFDCBE',
  surfL: '#FFF8F8', surfLowL: '#FEF0F2', surfMidL: '#F9EAEC', surfHighL: '#F3E4E7', surfHighestL: '#EDE0E2',
  onSurfL: '#22191B', onSurfVarL: '#524346', outL: '#847376', outVarL: '#D6C2C5',
  surfD: '#181113', surfLowestD: '#130C0E', surfLowD: '#21191B', surfMidD: '#251D1F', surfHighD: '#30282A', surfHighestD: '#3B3234',
  onSurfD: '#EFE0E2', onSurfVarD: '#D6C2C5', outD: '#9F8C8F', outVarD: '#524346',
};

const COOL_NEUTRALS = {
  secL: '#535F70', secContL: '#D7E3F8', onSecContL: '#101C2B',
  secD: '#BBC7DB', onSecD: '#253140', secContD: '#3C4858', onSecContD: '#D7E3F8',
  terL: '#6B5778', terContL: '#F3DAFF', onTerContL: '#251431',
  terD: '#D7BEE4', terContD: '#533F5F', onTerContD: '#F3DAFF',
  surfL: '#F8F9FF', surfLowL: '#F2F3FA', surfMidL: '#ECEEF4', surfHighL: '#E6E8EE', surfHighestL: '#E0E2E8',
  onSurfL: '#191C20', onSurfVarL: '#43474E', outL: '#74777F', outVarL: '#C4C6CF',
  surfD: '#111318', surfLowestD: '#0C0E13', surfLowD: '#191C20', surfMidD: '#1D2024', surfHighD: '#282A2F', surfHighestD: '#33353A',
  onSurfD: '#E2E2E9', onSurfVarD: '#C4C6CF', outD: '#8E9099', outVarD: '#43474E',
};

const GREEN_NEUTRALS = {
  secL: '#4C6358', secContL: '#CEE9DA', onSecContL: '#092016',
  secD: '#B3CCBE', onSecD: '#1F352B', secContD: '#354B40', onSecContD: '#CEE9DA',
  terL: '#3F6374', terContL: '#C3E8FC', onTerContL: '#001F2A',
  terD: '#A7CCE0', terContD: '#274B5C', onTerContD: '#C3E8FC',
  surfL: '#F5FBF5', surfLowL: '#EFF5EF', surfMidL: '#E9EFEA', surfHighL: '#E4EAE4', surfHighestL: '#DEE4DE',
  onSurfL: '#171D19', onSurfVarL: '#404943', outL: '#707973', outVarL: '#BFC9C2',
  surfD: '#0F1511', surfLowestD: '#0A0F0C', surfLowD: '#171D19', surfMidD: '#1B211D', surfHighD: '#252B27', surfHighestD: '#303632',
  onSurfD: '#DFE4DF', onSurfVarD: '#BFC9C2', outD: '#8A938C', outVarD: '#404943',
};

const WARM_NEUTRALS = {
  secL: '#765748', secContL: '#FFDBCB', onSecContL: '#2C160A',
  secD: '#E6BEAC', onSecD: '#432A1E', secContD: '#5C4032', onSecContD: '#FFDBCB',
  terL: '#655F31', terContL: '#ECE4A9', onTerContL: '#1F1C00',
  terD: '#D0C890', terContD: '#4D471C', onTerContD: '#ECE4A9',
  surfL: '#FFF8F6', surfLowL: '#FEF1EC', surfMidL: '#F8EBE7', surfHighL: '#F3E5E1', surfHighestL: '#EDE0DB',
  onSurfL: '#221A16', onSurfVarL: '#52443D', outL: '#85736C', outVarL: '#D7C2B9',
  surfD: '#1A120E', surfLowestD: '#140D0A', surfLowD: '#221A16', surfMidD: '#271E1A', surfHighD: '#322824', surfHighestD: '#3D332E',
  onSurfD: '#F0DFD8', onSurfVarD: '#D7C2B9', outD: '#A08D85', outVarD: '#52443D',
};

export const THEME_PRESETS: Record<ThemeColorId, ThemePreset> = {
  sakura:   { zh: '樱花粉', en: 'Sakura',   colors: { 50:'#fff1f2', 100:'#ffe4e6', 200:'#fecdd3', 300:'#fda4af', 400:'#fb7185', 500:'#f43f5e', 600:'#e11d48' }, md3: makeMd3Pair({ ...ROSE_NEUTRALS, primaryL:'#B81D4D', pContL:'#FFD9E1', onPContL:'#3F0014', primaryD:'#FFB1C2', onPD:'#660024', pContD:'#8F0037', onPContD:'#FFD9E1' }) },
  ocean:    { zh: '海洋蓝', en: 'Ocean',    colors: { 50:'#f0f9ff', 100:'#e0f2fe', 200:'#bae6fd', 300:'#7dd3fc', 400:'#38bdf8', 500:'#0ea5e9', 600:'#0284c7' }, md3: makeMd3Pair({ ...COOL_NEUTRALS, primaryL:'#00639A', pContL:'#CEE5FF', onPContL:'#001D32', primaryD:'#97CBFF', onPD:'#003353', pContD:'#004A76', onPContD:'#CEE5FF' }) },
  lavender: { zh: '薰衣草', en: 'Lavender', colors: { 50:'#f5f3ff', 100:'#ede9fe', 200:'#ddd6fe', 300:'#c4b5fd', 400:'#a78bfa', 500:'#8b5cf6', 600:'#7c3aed' }, md3: makeMd3Pair({ ...COOL_NEUTRALS, primaryL:'#6750A4', pContL:'#EADDFF', onPContL:'#21005D', primaryD:'#D0BCFF', onPD:'#381E72', pContD:'#4F378B', onPContD:'#EADDFF' }) },
  mint:     { zh: '薄荷绿', en: 'Mint',     colors: { 50:'#ecfdf5', 100:'#d1fae5', 200:'#a7f3d0', 300:'#6ee7b7', 400:'#34d399', 500:'#10b981', 600:'#059669' }, md3: makeMd3Pair({ ...GREEN_NEUTRALS, primaryL:'#006C4C', pContL:'#89F8C7', onPContL:'#002114', primaryD:'#6CDBAC', onPD:'#003826', pContD:'#005138', onPContD:'#89F8C7' }) },
  sunset:   { zh: '日落橙', en: 'Sunset',   colors: { 50:'#fff7ed', 100:'#ffedd5', 200:'#fed7aa', 300:'#fdba74', 400:'#fb923c', 500:'#f97316', 600:'#ea580c' }, md3: makeMd3Pair({ ...WARM_NEUTRALS, primaryL:'#9B4500', pContL:'#FFDBC9', onPContL:'#331200', primaryD:'#FFB68C', onPD:'#532200', pContD:'#763300', onPContD:'#FFDBC9' }) },
  berry:    { zh: '浆果紫', en: 'Berry',    colors: { 50:'#fdf4ff', 100:'#fae8ff', 200:'#f5d0fe', 300:'#f0abfc', 400:'#e879f9', 500:'#d946ef', 600:'#c026d3' }, md3: makeMd3Pair({ ...ROSE_NEUTRALS, primaryL:'#8E24AA', pContL:'#FAD8FF', onPContL:'#330040', primaryD:'#EFB0FF', onPD:'#540066', pContD:'#720E8B', onPContD:'#FAD8FF' }) },
  coral:    { zh: '珊瑚粉', en: 'Coral',    colors: { 50:'#fdf2f8', 100:'#fce7f3', 200:'#fbcfe8', 300:'#f9a8d4', 400:'#f472b6', 500:'#ec4899', 600:'#db2777' }, md3: makeMd3Pair({ ...ROSE_NEUTRALS, primaryL:'#AE2068', pContL:'#FFD9E6', onPContL:'#3E0020', primaryD:'#FFB0CF', onPD:'#630037', pContD:'#8B074F', onPContD:'#FFD9E6' }) },
  sky:      { zh: '天青色', en: 'Sky Blue', colors: { 50:'#ecfeff', 100:'#cffafe', 200:'#a5f3fc', 300:'#67e8f9', 400:'#22d3ee', 500:'#06b6d4', 600:'#0891b2' }, md3: makeMd3Pair({ ...COOL_NEUTRALS, primaryL:'#006877', pContL:'#A7EEFF', onPContL:'#001F25', primaryD:'#56D6EC', onPD:'#00363E', pContD:'#004E5A', onPContD:'#A7EEFF' }) },
  rose:     { zh: '玫瑰红', en: 'Rose',     colors: { 50:'#fef2f2', 100:'#fee2e2', 200:'#fecaca', 300:'#fca5a5', 400:'#f87171', 500:'#ef4444', 600:'#dc2626' }, md3: makeMd3Pair({ ...ROSE_NEUTRALS, primaryL:'#BA1A20', pContL:'#FFDAD6', onPContL:'#410003', primaryD:'#FFB4AB', onPD:'#690007', pContD:'#93000D', onPContD:'#FFDAD6' }) },
  teal:     { zh: '青碧色', en: 'Teal',     colors: { 50:'#f0fdfa', 100:'#ccfbf1', 200:'#99f6e4', 300:'#5eead4', 400:'#2dd4bf', 500:'#14b8a6', 600:'#0d9488' }, md3: makeMd3Pair({ ...GREEN_NEUTRALS, primaryL:'#006A60', pContL:'#74F8E5', onPContL:'#00201C', primaryD:'#53DBC9', onPD:'#003731', pContD:'#005048', onPContD:'#74F8E5' }) },
};

export const THEME_COLOR_IDS = Object.keys(THEME_PRESETS) as ThemeColorId[];

/** Pre-computed accent-500 RGB triplets for rgba(var(--accent-rgb), alpha) usage */
export const ACCENT_RGB_MAP: Record<ThemeColorId, string> = {
  sakura:   '244,63,94',
  ocean:    '14,165,233',
  lavender: '139,92,246',
  mint:     '16,185,129',
  sunset:   '249,115,22',
  berry:    '217,70,239',
  coral:    '236,72,153',
  sky:      '6,182,212',
  rose:     '239,68,68',
  teal:     '20,184,166',
};

// ─── Context ───
interface ThemeContextType {
  themeColor: ThemeColorId;
  setThemeColor: (id: ThemeColorId) => void;
  isDark: boolean;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  /** Shorthand: returns CSS var reference, e.g. ac(500) → 'var(--accent-500)' */
  ac: (shade: keyof ColorScale) => string;
  /** Current preset's color scale */
  colors: ColorScale;
  /** Material Design 3 Expressive palette for current theme & mode */
  md3: MD3Palette;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

// ─── Provider ───
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeColor, setThemeColorState] = useState<ThemeColorId>(() => {
    const saved = localStorage.getItem('hrt-theme-color');
    return (saved && saved in THEME_PRESETS) ? saved as ThemeColorId : 'sakura';
  });

  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    const savedMode = localStorage.getItem(THEME_MODE_KEY);
    if (isThemeMode(savedMode)) return savedMode;
    const legacyDark = localStorage.getItem('hrt-dark-mode');
    return legacyDark === '1' || legacyDark === 'true' ? 'dark' : 'light';
  });
  const [systemIsDark, setSystemIsDark] = useState(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  const isDark = themeMode === 'system' ? systemIsDark : themeMode === 'dark';

  // The last value cloud/cross-tab sync pushed into state, so the persist
  // effects can tell an external update from a user edit and avoid echoing it
  // straight back. This records the VALUE rather than raising a one-shot flag:
  // React drops a setState that lands on the value already held - which a burst
  // of notifications can easily do - and a flag armed for an update that never
  // commits would stay armed and swallow the user's next real change.
  const externalThemeValue = React.useRef<ThemeColorId | null>(null);
  const externalModeValue = React.useRef<ThemeMode | null>(null);
  const isInitialTheme = React.useRef(true);
  const isInitialMode = React.useRef(true);

  const colors = THEME_PRESETS[themeColor].colors;
  const md3 = isDark ? THEME_PRESETS[themeColor].md3.dark : THEME_PRESETS[themeColor].md3.light;

  // Apply MD3 Expressive + legacy CSS variables whenever theme or mode changes
  useEffect(() => {
    const root = document.documentElement;
    const c = THEME_PRESETS[themeColor].colors;
    const m = isDark ? THEME_PRESETS[themeColor].md3.dark : THEME_PRESETS[themeColor].md3.light;

    root.style.setProperty('--accent-50', c[50]);
    root.style.setProperty('--accent-100', c[100]);
    root.style.setProperty('--accent-200', c[200]);
    root.style.setProperty('--accent-300', c[300]);
    root.style.setProperty('--accent-400', c[400]);
    root.style.setProperty('--accent-500', c[500]);
    root.style.setProperty('--accent-600', c[600]);
    root.style.setProperty('--accent-rgb', ACCENT_RGB_MAP[themeColor]);

    // MD3 Expressive tonal palette tokens
    root.style.setProperty('--md-primary', m.primary);
    root.style.setProperty('--md-on-primary', m.onPrimary);
    root.style.setProperty('--md-primary-container', m.primaryContainer);
    root.style.setProperty('--md-on-primary-container', m.onPrimaryContainer);
    root.style.setProperty('--md-secondary', m.secondary);
    root.style.setProperty('--md-on-secondary', m.onSecondary);
    root.style.setProperty('--md-secondary-container', m.secondaryContainer);
    root.style.setProperty('--md-on-secondary-container', m.onSecondaryContainer);
    root.style.setProperty('--md-tertiary', m.tertiary);
    root.style.setProperty('--md-tertiary-container', m.tertiaryContainer);
    root.style.setProperty('--md-on-tertiary-container', m.onTertiaryContainer);
    root.style.setProperty('--md-surface', m.surface);
    root.style.setProperty('--md-surface-container-lowest', m.surfaceContainerLowest);
    root.style.setProperty('--md-surface-container-low', m.surfaceContainerLow);
    root.style.setProperty('--md-surface-container', m.surfaceContainer);
    root.style.setProperty('--md-surface-container-high', m.surfaceContainerHigh);
    root.style.setProperty('--md-surface-container-highest', m.surfaceContainerHighest);
    root.style.setProperty('--md-on-surface', m.onSurface);
    root.style.setProperty('--md-on-surface-variant', m.onSurfaceVariant);
    root.style.setProperty('--md-outline', m.outline);
    root.style.setProperty('--md-outline-variant', m.outlineVariant);
    root.style.setProperty('--md-error', m.error);
    root.style.setProperty('--md-error-container', m.errorContainer);
    root.style.setProperty('--md-on-error-container', m.onErrorContainer);

    // Map legacy surface/text tokens to MD3 tonal hierarchy so all modals & sub-pages harmonize
    root.style.setProperty('--bg-primary', m.surfaceContainerLowest);
    root.style.setProperty('--bg-secondary', m.surface);
    root.style.setProperty('--bg-card', m.surfaceContainerLow);
    root.style.setProperty('--bg-card-hover', m.surfaceContainerHigh);
    root.style.setProperty('--text-primary', m.onSurface);
    root.style.setProperty('--text-secondary', m.onSurfaceVariant);
    root.style.setProperty('--text-tertiary', m.outline);
    root.style.setProperty('--border-primary', m.outlineVariant);
    root.style.setProperty('--border-secondary', m.surfaceContainerHigh);
  }, [themeColor, isDark]);

  // Apply dark mode class
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => setSystemIsDark(event.matches);
    setSystemIsDark(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  // Mirror the derived boolean into the legacy key for older clients. This runs
  // on every isDark change - including a system-theme flip under 'system' mode -
  // and deliberately touches no timestamp: nothing the user did has changed.
  useEffect(() => {
    localStorage.setItem('hrt-dark-mode', isDark ? '1' : '0');
  }, [isDark]);

  // Persist & notify cloud sync (skip on initial mount and external updates)
  useEffect(() => {
    if (isInitialTheme.current) {
      isInitialTheme.current = false;
      return;
    }
    localStorage.setItem('hrt-theme-color', themeColor);
    const wasExternal = externalThemeValue.current === themeColor;
    externalThemeValue.current = null;
    if (wasExternal) return;
    const now = new Date().toISOString();
    localStorage.setItem('hrt-last-modified', now);
    localStorage.setItem('hrt-last-data-updated', now);
    window.dispatchEvent(new CustomEvent('hrt-local-data-updated', { detail: { key: 'hrt-theme-color' } }));
  }, [themeColor]);
  useEffect(() => {
    if (isInitialMode.current) {
      isInitialMode.current = false;
      return;
    }
    localStorage.setItem(THEME_MODE_KEY, themeMode);
    const wasExternal = externalModeValue.current === themeMode;
    externalModeValue.current = null;
    if (wasExternal) return;
    const now = new Date().toISOString();
    localStorage.setItem('hrt-last-modified', now);
    localStorage.setItem('hrt-last-data-updated', now);
    window.dispatchEvent(new CustomEvent('hrt-local-data-updated', { detail: { key: THEME_MODE_KEY } }));
  }, [themeMode]);

  // Listen for storage changes (cross-tab / cloud sync)
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === 'hrt-theme-color' && e.newValue && e.newValue in THEME_PRESETS) {
        externalThemeValue.current = e.newValue as ThemeColorId;
        setThemeColorState(e.newValue as ThemeColorId);
      }
      if (e.key === THEME_MODE_KEY && isThemeMode(e.newValue)) {
        externalModeValue.current = e.newValue;
        setThemeModeState(e.newValue);
      } else if (e.key === 'hrt-dark-mode' && !localStorage.getItem(THEME_MODE_KEY)) {
        // Only honoured while this device has no explicit mode of its own: an
        // older client's boolean must not override a mode the user picked here.
        const next: ThemeMode = e.newValue === '1' || e.newValue === 'true' ? 'dark' : 'light';
        externalModeValue.current = next;
        setThemeModeState(next);
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const setThemeColor = useCallback((id: ThemeColorId) => {
    setThemeColorState(id);
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
  }, []);

  const ac = useCallback((shade: keyof ColorScale) => `var(--accent-${shade})`, []);

  const value = useMemo(() => ({
    themeColor, setThemeColor, isDark, themeMode, setThemeMode, ac, colors, md3,
  }), [themeColor, setThemeColor, isDark, themeMode, setThemeMode, ac, colors, md3]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
