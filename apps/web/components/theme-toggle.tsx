'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/lib/theme-context';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return <button type="button" className="theme-toggle" role="switch" aria-label="Dark mode"
    aria-checked={theme === 'dark'} title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
    <Sun size={18} aria-hidden="true" /><Moon size={18} aria-hidden="true" />
  </button>;
}
