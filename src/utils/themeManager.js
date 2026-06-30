/**
 * Theme manager for light/dark mode.
 *
 * Pure JS — no JSX, no framework dependencies.
 * Call `initTheme()` as early as possible (in index.html or at the top of main.jsx)
 * to prevent a flash of the wrong theme.
 */

const STORAGE_KEY = 'theme';
const DARK_CLASS = 'dark';

/**
 * Reads the user's saved theme preference from localStorage,
 * falling back to the OS `prefers-color-scheme` setting.
 * Sets the `dark` class on `<html>` before first paint.
 *
 * @returns {'light' | 'dark'} The resolved theme.
 */
export function initTheme() {
  const stored = localStorage.getItem(STORAGE_KEY);
  let theme;

  if (stored === 'dark' || stored === 'light') {
    theme = stored;
  } else {
    const prefersDark =
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    theme = prefersDark ? 'dark' : 'light';
  }

  applyTheme(theme);
  return theme;
}

/**
 * Toggles between light and dark themes.
 * Persists the new preference to localStorage and updates the document class.
 *
 * @returns {'light' | 'dark'} The newly active theme.
 */
export function toggleTheme() {
  const current = getTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(STORAGE_KEY, next);
  applyTheme(next);
  return next;
}

/**
 * Returns the current theme based on the document root class.
 *
 * @returns {'light' | 'dark'} The current theme.
 */
export function getTheme() {
  return document.documentElement.classList.contains(DARK_CLASS)
    ? 'dark'
    : 'light';
}

/**
 * Applies the given theme by toggling the `dark` class on `<html>`.
 *
 * @param {'light' | 'dark'} theme - The theme to apply.
 */
function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.classList.add(DARK_CLASS);
  } else {
    document.documentElement.classList.remove(DARK_CLASS);
  }
}
