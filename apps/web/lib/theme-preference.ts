export type Theme = 'light' | 'dark';
export const preferenceKey = 'assets-funded.theme';
const legacyKey = 'assets-funded.public-landing.theme';

// Executes in <head> before the browser paints. Only migrate a recognized value.
export const initializeTheme = `(() => {
  let theme = 'light';
  try {
    const key = ${JSON.stringify(preferenceKey)};
    const legacy = ${JSON.stringify(legacyKey)};
    const saved = localStorage.getItem(key) ?? localStorage.getItem(legacy);
    if (saved === 'light' || saved === 'dark') {
      theme = saved;
      localStorage.setItem(key, theme);
      localStorage.removeItem(legacy);
    }
  } catch {}
  document.documentElement.dataset.theme = theme;
})();`;
