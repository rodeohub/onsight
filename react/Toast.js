'use client';
// Onsight: toasts (React). Needs @slacklineinternational/onsight/components.css loaded.
// Docs: docs/components/toast.md
// Wrap the app once in <ToastProvider>, then: const toast = useToast(); toast('Saved', { variant: 'success' });
import { createContext, createElement as h, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { StatusIcon } from './icons.js';

const ToastContext = createContext(null);
const closeIcon = h('svg', { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }, h('path', { d: 'M6 6l12 12M18 6L6 18' }));

function ToastItem({ toast, onRemove, onClose, onFocusIn, closeLabel }) {
  const timer = useRef(null);
  const hovered = useRef(false);
  const focused = useRef(false);
  const ms = toast.duration === undefined ? (toast.variant === 'danger' ? 0 : 6000) : toast.duration;
  const stop = useCallback(() => clearTimeout(timer.current), []);
  // The timer runs only while the pointer is away and focus is outside; every start clears the old timer.
  const start = useCallback(() => {
    clearTimeout(timer.current);
    if (ms > 0 && !hovered.current && !focused.current) timer.current = setTimeout(() => onRemove(toast.id), ms);
  }, [ms, onRemove, toast.id]);
  useEffect(() => { start(); return stop; }, [start, stop]);
  return h(
    'div',
    {
      className: ['isa-toast', toast.variant !== 'info' && `isa-toast--${toast.variant}`].filter(Boolean).join(' '),
      role: toast.variant === 'danger' ? 'alert' : undefined,
      onMouseEnter: () => { hovered.current = true; stop(); },
      onMouseLeave: () => { hovered.current = false; start(); },
      onFocus: (e) => { focused.current = true; stop(); onFocusIn(e.relatedTarget); },
      onBlur: (e) => { if (e.currentTarget.contains(e.relatedTarget)) return; focused.current = false; start(); },
    },
    h(StatusIcon, { name: toast.variant }),
    h('div', { className: 'isa-toast__body' }, toast.title ? h('strong', { className: 'isa-toast__title' }, toast.title) : null, h('span', null, toast.message)),
    h('button', { type: 'button', className: 'isa-toast__close', 'aria-label': closeLabel, onClick: (e) => onClose(toast.id, e.currentTarget) }, closeIcon),
  );
}

export function ToastProvider({ children, regionLabel = 'Notifications', closeLabel = 'Close' }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const region = useRef(null);
  const returnTo = useRef(null); // the page element that had focus before it moved into a toast
  const remove = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const onFocusIn = useCallback((from) => { if (from && !region.current?.contains(from)) returnTo.current = from; }, []);
  // Closing with the button keeps focus in the page: next toast, else previous toast, else where focus was before.
  const onClose = useCallback((id, button) => {
    const item = button.closest('.isa-toast');
    const sibling = item.nextElementSibling ?? item.previousElementSibling;
    const target = sibling?.querySelector('.isa-toast__close') ?? (returnTo.current?.isConnected ? returnTo.current : null);
    remove(id);
    target?.focus();
  }, [remove]);
  // Errors stay until closed; other toasts leave after `duration` ms (default 6000).
  const show = useCallback((message, { variant = 'info', title, duration } = {}) => {
    const id = ++nextId.current;
    setToasts((list) => [...list, { id, message, variant, title, duration }]);
    return () => remove(id);
  }, [remove]);
  // A new toast is visible when the stack scrolls.
  useEffect(() => { if (region.current) region.current.scrollTop = region.current.scrollHeight; }, [toasts.length]);
  return h(
    ToastContext.Provider,
    { value: show },
    children,
    // The live region is always in the page, so screen readers announce toasts added to it.
    h('div', { ref: region, className: 'isa-toast-region', role: 'region', 'aria-label': regionLabel, 'aria-live': 'polite' }, toasts.map((t) => h(ToastItem, { key: t.id, toast: t, onRemove: remove, onClose, onFocusIn, closeLabel }))),
  );
}

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error('[isa] useToast needs a <ToastProvider> around the app.');
  return show;
}
