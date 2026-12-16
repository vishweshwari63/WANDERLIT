import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './useAuth';
import { ThemeContext } from './themeContextInstance';

const THEME_STORAGE_KEY = 'wanderlit_theme';

export function ThemeProvider({ children }) {
  const { user } = useAuth();
  const [localTheme, setLocalTheme] = useState(() => {
    if (typeof window === 'undefined') return null;
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  });

  const userTheme =
    user?.themePreference === 'light' || user?.themePreference === 'dark'
      ? user.themePreference
      : null;

  const theme = localTheme ?? userTheme ?? 'dark';

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme]);

  const setTheme = useCallback(
    async (nextTheme) => {
      const normalized = nextTheme === 'light' ? 'light' : 'dark';
      setLocalTheme(normalized);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
      }

      if (user?.authenticated) {
        try {
          await api.patch('/reader/preferences', { themePreference: normalized });
        } catch {
          // Keep optimistic local preference even if offline
        }
      }
    },
    [user?.authenticated]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
