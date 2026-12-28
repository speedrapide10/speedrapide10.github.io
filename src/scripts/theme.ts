export function currentTheme(): string {
  try { return localStorage.getItem('theme') || 'dark'; } catch { return 'dark'; }
}

export function applyTheme(theme: string) {
  try { localStorage.setItem('theme', theme); } catch { /* private mode: applies to this page only */ }
  const dark = theme === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches : theme !== 'light';
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.classList.toggle('light', !dark);
  dispatchEvent(new Event('themechange'));
}
