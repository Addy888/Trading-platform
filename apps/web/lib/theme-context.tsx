'use client';

import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { preferenceKey, type Theme } from './theme-preference';

const changeEvent = 'assets-funded:theme';
const snapshot = (): Theme => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
const serverSnapshot = (): Theme => 'light';

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event(changeEvent));
}

function setTheme(theme: Theme) {
  apply(theme);
  try { localStorage.setItem(preferenceKey, theme); } catch { /* Keep the in-memory choice. */ }
}

function subscribe(notify: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.storageArea === localStorage && (event.key === preferenceKey || event.key === null)) {
      apply(event.newValue === 'dark' ? 'dark' : 'light');
    }
  }
  window.addEventListener(changeEvent, notify);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(changeEvent, notify);
    window.removeEventListener('storage', onStorage);
  };
}

const ThemeContext = createContext<{ theme: Theme; setTheme: typeof setTheme } | null>(null);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme requires ThemeProvider');
  return value;
}
