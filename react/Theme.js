'use client';
// Onsight: theme switch (React). Docs: docs/foundations/theming.md
// <html data-theme="light|dark|system">. The choice is kept in localStorage under "isa-theme".
import { createElement as h, useCallback, useEffect, useSyncExternalStore } from 'react';

const KEY = 'isa-theme';
const icon = h('svg', { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }, h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M12 3v18M12 7l5 -2M12 12h9M12 17l5 2' }));
const readDark = () => { const t = document.documentElement.dataset.theme; return t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches); };

// Tells the hook when the mode changes from outside it: another switch, a script that sets data-theme,
// or the device changing while data-theme is "system".
function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', onChange);
  return () => { observer.disconnect(); media.removeEventListener('change', onChange); };
}

// Returns [dark, setDark]. Starts light, reads the saved choice after mount (so server and first client
// render match) and follows every later change, so several switches on a page stay in step.
export function useTheme() {
  const dark = useSyncExternalStore(subscribe, readDark, () => false);
  useEffect(() => {
    try { const saved = localStorage.getItem(KEY); if (saved) document.documentElement.dataset.theme = saved; } catch { /* no storage */ }
  }, []);
  const setDark = useCallback((next) => {
    const theme = next ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(KEY, theme); } catch { /* storage blocked */ }
  }, []);
  return [dark, setDark];
}

// A toggle button. In the Header pass it as an action: <Header actions={<ThemeToggle className="isa-header__button" />} />
export function ThemeToggle({ label = 'Dark mode', showLabel = false, className = 'isa-button isa-button--neutral', ...rest }) {
  const [dark, setDark] = useTheme();
  return h('button', { type: 'button', ...rest, className, 'aria-pressed': dark, 'aria-label': showLabel ? undefined : label, onClick: () => setDark(!dark) }, icon, showLabel ? label : null);
}
