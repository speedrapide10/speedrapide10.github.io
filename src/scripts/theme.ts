export function currentTheme(): string {
  try { return localStorage.getItem('theme') || 'system'; } catch { return 'system'; }
}

export function applyTheme(theme: string) {
  try { localStorage.setItem('theme', theme); } catch { /* private mode: applies to this page only */ }
  const dark = theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.classList.toggle('light', !dark);
  document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content = dark ? '#0c1627' : '#e6ebf1';
  dispatchEvent(new Event('themechange'));
}
