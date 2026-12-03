import { useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'thnckh_theme_mode_v1';

function buildFaviconSvgDataUrl(mode: ThemeMode): string {
  const bg = mode === 'dark' ? '#1c1c1e' : '#FFFFFF';
  const fg = mode === 'dark' ? '#FFFFFF' : '#0F172A';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${bg}" rx="50"/><circle cx="50" cy="50" r="47" fill="none" stroke="${fg}" stroke-width="6"/><g transform="translate(15, 18)" fill="none" stroke="${fg}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="38" r="12"/><line x1="36" y1="14" x2="36" y2="50"/><polyline points="46,26 58,38 46,50"/></g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }

    if (typeof document !== 'undefined') {
      const faviconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (faviconLink) {
        faviconLink.href = buildFaviconSvgDataUrl(theme);
      }
      const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (themeColorMeta) {
        themeColorMeta.content = theme === 'dark' ? '#1c1c1e' : '#FFFFFF';
      }
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return { theme, setTheme, toggleTheme };
}
