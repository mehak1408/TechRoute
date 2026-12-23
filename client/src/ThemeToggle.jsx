import { useEffect, useState } from 'react';
import './dark.css';

function initial() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
  } catch { /* storage blocked: use the system setting */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
document.documentElement.dataset.theme = initial();

export default function ThemeToggle() {
  const [theme, setTheme] = useState(initial);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch { /* not remembered */ }
    setTheme(next);
  };
  return (
    <button type="button" onClick={toggle} title="Switch theme" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      className="grid size-9 place-items-center rounded-full border border-slate-300">
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  );
}
