const system = matchMedia('(prefers-color-scheme: dark)');

export function currentTheme(): string {
  return document.documentElement.dataset.theme || 'system';
}

/* The script in Layout.astro does the same before first paint. */
function show(theme: string) {
  const dark = theme === 'system' ? system.matches : theme === 'dark';
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle('dark', dark);
  root.classList.toggle('light', !dark);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
  dispatchEvent(new Event('themechange'));
}

export function applyTheme(theme: string) {
  try { localStorage.setItem('theme', theme); } catch { /* private mode: applies to this page only */ }
  show(theme);
}

/* Follow the system while the page is open. */
system.addEventListener('change', () => { if (currentTheme() === 'system') show('system'); });
