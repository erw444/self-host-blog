import { useEffect, useRef, useState } from 'react';

// The key the visitor's choice is stored under. index.html reads the same key
// before React mounts, so keep the two in sync.
const STORAGE_KEY = 'theme';

/** The theme the operating system asks for: 'dark' or 'light'. */
function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function savedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'dark' || saved === 'light' ? saved : null;
  } catch {
    // Storage can be unavailable (private mode); fall back to the system.
    return null;
  }
}

/**
 * The site colour theme, 'light' or 'dark'. Starts from the visitor's saved
 * choice, or the system preference; toggling persists the choice. The theme is
 * applied as `data-bs-theme` on <html>, which is what switches Bootstrap's
 * dark mode; blog.css overrides the site palette to match.
 */
export default function useTheme() {
  const [theme, setTheme] = useState(() => savedTheme() ?? systemTheme());
  const chosen = useRef(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme);
  }, [theme]);

  // Follow the system while the visitor has not chosen a theme themselves.
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!query) return undefined;
    const followSystem = () => {
      if (!chosen.current && !savedTheme()) setTheme(systemTheme());
    };
    query.addEventListener('change', followSystem);
    return () => query.removeEventListener('change', followSystem);
  }, []);

  const toggle = () => {
    chosen.current = true;
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // The theme still applies for this visit even if it cannot be saved.
      }
      return next;
    });
  };

  return { theme, toggle };
}