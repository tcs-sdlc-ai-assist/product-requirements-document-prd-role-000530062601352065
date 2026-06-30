import { useState } from 'react';
import { SunIcon, MoonIcon } from '../icons/index.jsx';
import { toggleTheme, getTheme } from '../../utils/themeManager.js';

export function ThemeToggle() {
  const [theme, setTheme] = useState(() => getTheme());

  function handleToggle() {
    const next = toggleTheme();
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="Toggle theme"
      className="rounded-md p-2 text-foreground hover:bg-surface-raised transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {theme === 'dark' ? (
        <SunIcon className="h-5 w-5" />
      ) : (
        <MoonIcon className="h-5 w-5" />
      )}
    </button>
  );
}
