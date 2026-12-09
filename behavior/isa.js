// Onsight: small behavior script for plain HTML pages (React projects use @slacklineinternational/onsight/react instead).
// Load it once as a module script (type="module") from dist/isa.js, or import { init } from "@slacklineinternational/onsight/isa.js".
// Tabs:   <div class="isa-tabs" role="tablist"> with <button role="tab" aria-controls="panel-id">
// Autocomplete: <div class="isa-autocomplete" data-isa-autocomplete> with an input (role="combobox") and a <ul role="listbox"> of options
// Picker (multiselect, menu select): <div class="isa-picker" data-isa-picker> with a button (aria-controls) and a panel of checkboxes or radios
// Table selection: <table class="isa-table" data-isa-select>: the header checkbox selects or clears all rows and shows a mixed state
// Filters: <button class="isa-filters__toggle" aria-expanded="false"> opens the fields on phones
// Theme: <button data-isa-theme-toggle aria-pressed="false"> switches light and dark and remembers the choice; setTheme('dark')
// Toast:  <button data-isa-toast="Saved" data-isa-toast-variant="success">, or showToast('Saved', { variant: 'success' })
// Tooltip: closes with Escape (showing is done by CSS)
// Dialog and Drawer: <button data-isa-dialog-open="dialog-id">, and inside the dialog <button data-isa-dialog-close>

function selectTab(list, tab, focus) {
  for (const t of list.querySelectorAll('[role="tab"]')) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
    if (panel) panel.hidden = !on;
  }
  if (focus) {
    tab.focus();
    tab.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }
  list.dispatchEvent(new CustomEvent('isa:tabchange', { bubbles: true, detail: { tab } }));
}

export function initTabs(root = document) {
  for (const list of root.querySelectorAll('.isa-tabs[role="tablist"]')) {
    if (list.dataset.isaReady) continue;
    list.dataset.isaReady = 'true';
    const enabled = () => [...list.querySelectorAll('[role="tab"]')].filter((t) => !t.disabled && t.getAttribute('aria-disabled') !== 'true');
    // A selected tab that is disabled is replaced by the first enabled one.
    const marked = list.querySelector('[role="tab"][aria-selected="true"]');
    const current = marked && enabled().includes(marked) ? marked : enabled()[0];
    if (current) {
      selectTab(list, current, false);
      // Bring the selected tab into view by moving the row only (the page does not jump).
      const t = current.getBoundingClientRect(), r = list.getBoundingClientRect();
      if (t.left < r.left) list.scrollLeft += t.left - r.left;
      else if (t.right > r.right) list.scrollLeft += t.right - r.right;
    }
    list.addEventListener('click', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (tab && enabled().includes(tab)) selectTab(list, tab, false);
    });
    list.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const tabs = enabled();
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const next = { ArrowRight: tabs[(i + 1) % tabs.length], ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length], Home: tabs[0], End: tabs[tabs.length - 1] }[e.key];
      if (next) { e.preventDefault(); selectTab(list, next, true); }
    });
  }
}

export function initDialogs(root = document) {
  if (root.isaDialogsReady) return;
  root.isaDialogsReady = true;
  root.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-isa-dialog-open]');
    if (opener) return document.getElementById(opener.dataset.isaDialogOpen)?.showModal();
    if (e.target.closest('[data-isa-dialog-close]')) return e.target.closest('dialog')?.close();
    if (e.target.matches('dialog.isa-dialog, dialog.isa-drawer')) e.target.close(); // click on the dimmed area
  });
}

export function initTooltips(root = document) {
  if (root.isaTooltipsReady) return;
  root.isaTooltipsReady = true;
  const restore = (e) => e.target.closest?.('.isa-tooltip[data-dismissed]')?.removeAttribute('data-dismissed');
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const tip of root.querySelectorAll('.isa-tooltip:hover, .isa-tooltip:focus-within')) tip.dataset.dismissed = 'true';
  });
  // Nudge the tooltip sideways if it would leave the screen.
  const fit = (e) => {
    const content = e.target.closest?.('.isa-tooltip')?.querySelector(':scope > .isa-tooltip__content');
    if (!content) return;
    content.style.setProperty('--isa-tooltip-shift', '0px');
    const rect = content.getBoundingClientRect(), edge = 8, width = document.documentElement.clientWidth;
    const shift = rect.left < edge ? edge - rect.left : rect.right > width - edge ? width - edge - rect.right : 0;
    content.style.setProperty('--isa-tooltip-shift', `${shift}px`);
  };
  root.addEventListener('mouseover', fit);
  root.addEventListener('focusin', fit);
  root.addEventListener('focusout', restore);
  root.addEventListener('mouseout', (e) => { if (!e.relatedTarget || !e.target.closest?.('.isa-tooltip')?.contains(e.relatedTarget)) restore(e); });
}

const TOAST_ICONS = {
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  success: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  warning: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',
  danger: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16h.01"/>',
};
const svg = (paths) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

// Shows a short message at the bottom of the screen. Returns a function that removes it.
// Errors stay until closed; other toasts leave after `duration` ms (default 6000, paused while hovered or focused).
export function showToast(message, { variant = 'info', title = '', duration, closeLabel = 'Close', regionLabel = 'Notifications' } = {}) {
  let region = document.querySelector('.isa-toast-region');
  if (!region) {
    region = document.createElement('div');
    region.className = 'isa-toast-region';
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', regionLabel);
    region.setAttribute('aria-live', 'polite');
    document.body.append(region);
  }
  const toast = document.createElement('div');
  toast.className = `isa-toast${variant === 'info' ? '' : ` isa-toast--${variant}`}`;
  if (variant === 'danger') toast.setAttribute('role', 'alert');
  toast.innerHTML = `${svg(TOAST_ICONS[variant] ?? TOAST_ICONS.info)}<div class="isa-toast__body"><strong class="isa-toast__title"></strong><span></span></div><button type="button" class="isa-toast__close">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`;
  const [titleEl, textEl] = toast.querySelector('.isa-toast__body').children;
  if (title) titleEl.textContent = title; else titleEl.remove();
  textEl.textContent = message; // text only: never HTML from data
  toast.querySelector('.isa-toast__close').setAttribute('aria-label', closeLabel);
  const ms = duration === undefined ? (variant === 'danger' ? 0 : 6000) : duration;
  let timer;
  let hovered = false;
  let focused = false;
  const stop = () => clearTimeout(timer);
  // The timer runs only while the pointer is away and focus is outside; every start clears the old timer.
  const start = () => { stop(); if (ms > 0 && !hovered && !focused) timer = setTimeout(remove, ms); };
  function remove() { stop(); toast.remove(); }
  const close = toast.querySelector('.isa-toast__close');
  toast.addEventListener('mouseenter', () => { hovered = true; stop(); });
  toast.addEventListener('mouseleave', () => { hovered = false; start(); });
  toast.addEventListener('focusin', (e) => {
    focused = true; stop();
    if (e.relatedTarget && !region.contains(e.relatedTarget)) region.isaReturnTo = e.relatedTarget; // the page element that had focus before it moved into the toasts
  });
  toast.addEventListener('focusout', (e) => {
    if (toast.contains(e.relatedTarget)) return;
    focused = false; start();
  });
  // Closing with the button keeps focus in the page: next toast, else previous toast, else where focus was before.
  close.addEventListener('click', () => {
    const toasts = [...region.querySelectorAll('.isa-toast')];
    const i = toasts.indexOf(toast);
    const next = toasts[i + 1] ?? toasts[i - 1];
    remove();
    const target = next?.querySelector('.isa-toast__close') ?? (region.isaReturnTo?.isConnected ? region.isaReturnTo : null);
    target?.focus();
  });
  region.append(toast);
  region.scrollTop = region.scrollHeight; // a new toast is visible when the stack scrolls
  start();
  return remove;
}

export function initToasts(root = document) {
  if (root.isaToastsReady) return;
  root.isaToastsReady = true;
  root.addEventListener('click', (e) => {
    const trigger = e.target.closest?.('[data-isa-toast]');
    if (trigger) showToast(trigger.dataset.isaToast, { variant: trigger.dataset.isaToastVariant, title: trigger.dataset.isaToastTitle });
  });
}

// Autocomplete: filters the listed options while typing; arrow keys, Enter and Escape as in the ARIA combobox pattern.
// Fires "isa:select" on the wrapper with detail { value, label }; a hidden input inside receives the value.
export function initAutocompletes(root = document) {
  for (const box of root.querySelectorAll('[data-isa-autocomplete]')) {
    if (box.dataset.isaReady) continue;
    box.dataset.isaReady = 'true';
    const input = box.querySelector('input[role="combobox"]');
    const list = box.querySelector('[role="listbox"]');
    if (!input || !list) continue;
    const empty = box.querySelector('.isa-autocomplete__empty');
    const hidden = box.querySelector('input[type="hidden"]');
    const custom = box.hasAttribute('data-isa-allow-custom'); // text that matches no option counts too
    const options = [...list.querySelectorAll('[role="option"]')];
    options.forEach((o, i) => { o.dataset.label = o.textContent.trim(); o.id ||= `${list.id || 'isa-ac'}-${i}`; });
    const visible = () => options.filter((o) => !o.hidden);
    let active = null;
    let typed = false; // typing filters the list; after a pick it shows every option again
    const setActive = (o) => {
      active?.classList.remove('is-active');
      active = o;
      if (o) { o.classList.add('is-active'); o.scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', o.id); }
      else input.removeAttribute('aria-activedescendant');
    };
    const close = () => { list.hidden = true; if (empty) empty.hidden = true; input.setAttribute('aria-expanded', 'false'); setActive(null); };
    const open = () => {
      const q = typed ? input.value.trim().toLowerCase() : '';
      for (const o of options) {
        const label = o.dataset.label;
        const at = q ? label.toLowerCase().indexOf(q) : 0;
        o.hidden = at < 0;
        o.textContent = '';
        if (q && at >= 0) {
          const mark = document.createElement('mark');
          mark.textContent = label.slice(at, at + q.length);
          // One wrapper: the option is a flex row, so loose text and <mark> would become separate columns.
          const text = document.createElement('span');
          text.append(label.slice(0, at), mark, label.slice(at + q.length));
          o.append(text);
        } else o.textContent = label;
      }
      const any = visible().length > 0;
      list.hidden = !any;
      if (empty) empty.hidden = any || custom;
      input.setAttribute('aria-expanded', String(any));
      setActive(null);
    };
    const select = (o) => {
      for (const x of options) x.setAttribute('aria-selected', String(x === o));
      input.value = o.dataset.label;
      typed = false;
      if (hidden) hidden.value = o.dataset.value ?? o.dataset.label;
      close();
      box.dispatchEvent(new CustomEvent('isa:select', { bubbles: true, detail: { value: o.dataset.value ?? o.dataset.label, label: o.dataset.label } }));
    };
    input.addEventListener('input', () => {
      typed = true;
      const text = input.value.trim();
      const match = custom ? options.find((o) => o.dataset.label.toLowerCase() === text.toLowerCase()) : null;
      for (const x of options) x.setAttribute('aria-selected', String(x === match));
      if (hidden) hidden.value = match ? match.dataset.value ?? match.dataset.label : custom ? text : '';
      open();
    });
    input.addEventListener('click', open);
    input.addEventListener('keydown', (e) => {
      const isOpen = !list.hidden;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isOpen) open();
        const v = visible();
        if (!v.length) return;
        const i = v.indexOf(active);
        setActive(e.key === 'ArrowDown' ? v[(i + 1) % v.length] : v[(i - 1 + v.length) % v.length]);
      } else if (e.key === 'Enter' && isOpen && active) { e.preventDefault(); select(active); }
      else if (e.key === 'Escape' && (isOpen || (empty && !empty.hidden))) { e.preventDefault(); close(); }
    });
    list.addEventListener('pointerdown', (e) => e.preventDefault()); // keep focus in the input
    list.addEventListener('click', (e) => { const o = e.target.closest('[role="option"]'); if (o) select(o); });
    input.addEventListener('blur', close);
  }
}

export function initFilters(root = document) {
  for (const toggle of root.querySelectorAll('.isa-filters__toggle')) {
    if (toggle.dataset.isaReady) continue;
    toggle.dataset.isaReady = 'true';
    toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true')));
  }
}

// Picker: a button opens a panel of native checkboxes (pick several) or radios (pick one).
// Focus moves into the panel on open; Escape, Enter, Tab away or a click outside closes it and the button
// shows the choice. Wrapper data: data-isa-placeholder (shown when nothing is picked) and data-isa-count
// (several picked, "{n}" is the number; default "{n} selected").
function pickerSummary(box) {
  const value = box.querySelector('.isa-picker__value');
  if (!value) return;
  const picked = [...box.querySelectorAll('.isa-picker__panel input:checked')];
  const labelOf = (input) => input.closest('label')?.querySelector('span');
  value.classList.toggle('isa-picker__value--placeholder', picked.length === 0);
  if (picked.length === 0) value.textContent = box.dataset.isaPlaceholder ?? '';
  else if (picked.length === 1) value.replaceChildren(...[...(labelOf(picked[0])?.childNodes ?? [])].map((n) => n.cloneNode(true)));
  else value.textContent = (box.dataset.isaCount ?? '{n} selected').replace('{n}', picked.length);
}
export function initPickers(root = document) {
  for (const box of root.querySelectorAll('[data-isa-picker]')) {
    if (box.dataset.isaReady) continue;
    box.dataset.isaReady = 'true';
    const button = box.querySelector('.isa-picker__button');
    const panel = button && document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) continue;
    const inputs = () => [...panel.querySelectorAll('input:not(:disabled)')];
    // A press outside closes the panel. The press on the field's own <label> counts as inside: the label
    // forwards a click to the button, which would open the panel again.
    const outside = (e) => { if (!box.contains(e.target) && !e.target.closest?.(`label[for="${button.id}"]`)) close(false); };
    const close = (focusButton) => {
      if (panel.hidden) return;
      panel.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      document.removeEventListener('pointerdown', outside);
      if (focusButton) button.focus();
    };
    const open = () => {
      panel.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      document.addEventListener('pointerdown', outside);
      (inputs().find((i) => i.checked) ?? inputs()[0])?.focus();
    };
    button.addEventListener('click', () => (panel.hidden ? open() : close(false)));
    button.addEventListener('keydown', (e) => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && panel.hidden) { e.preventDefault(); open(); } });
    // Escape anywhere in the picker (also on the button, when no option can take focus); Enter inside the panel.
    box.addEventListener('keydown', (e) => {
      if (panel.hidden) return;
      if (e.key === 'Escape' || (e.key === 'Enter' && panel.contains(e.target))) { e.preventDefault(); close(true); }
    });
    panel.addEventListener('change', () => pickerSummary(box));
    // A press in the panel keeps focus where it is (labels are not focusable, and Safari and Firefox on macOS
    // do not focus a clicked box); the click still checks it, and then focus goes to that box.
    panel.addEventListener('pointerdown', (e) => e.preventDefault());
    // A pick with the pointer closes a menu (radios); arrow keys move through radios without closing.
    panel.addEventListener('click', (e) => {
      if (!e.target.matches('input')) return;
      if (e.detail > 0 && e.target.type === 'radio') close(true);
      else e.target.focus();
    });
    // Tab away closes. Only when focus lands somewhere: a click that focuses nothing (relatedTarget null) is
    // handled by the outside press, so a click inside the panel or on the button does not close it here.
    box.addEventListener('focusout', (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) close(false); });
    box.closest('form')?.addEventListener('reset', () => setTimeout(() => pickerSummary(box)));
    pickerSummary(box);
  }
}

// Table row selection. Only on tables marked data-isa-select (React tables manage their own state).
// The header box checks or clears every enabled row box, firing a change event on each one it changes,
// and shows a mixed state when only some rows are checked.
const rowBoxes = (table) => [...table.querySelectorAll('tbody .isa-table__select input[type="checkbox"]:not(:disabled)')];
function syncSelectAll(table) {
  const all = table.querySelector('thead .isa-table__select input[type="checkbox"]');
  if (!all) return;
  const boxes = rowBoxes(table), checked = boxes.filter((b) => b.checked).length;
  all.checked = boxes.length > 0 && checked === boxes.length;
  all.indeterminate = checked > 0 && checked < boxes.length;
}
export function initTableSelection(root = document) {
  // Also on a repeat call, so tables added later (with rows already checked) show the right header state.
  for (const table of root.querySelectorAll('table[data-isa-select]')) syncSelectAll(table);
  if (root.isaTableSelectionReady) return;
  root.isaTableSelectionReady = true;
  root.addEventListener('change', (e) => {
    const box = e.target;
    const table = box.closest?.('table[data-isa-select]');
    if (!table || !box.matches('.isa-table__select input[type="checkbox"]')) return;
    if (box.closest('thead')) {
      // Read the header state once: each row's change event below re-syncs the header box.
      const on = box.checked;
      for (const b of rowBoxes(table)) {
        if (b.checked === on) continue;
        b.checked = on;
        b.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    syncSelectAll(table);
  });
  // A form reset changes the boxes without change events. It happens after the reset event, so wait a tick.
  root.addEventListener('reset', (e) => setTimeout(() => {
    for (const table of e.target.querySelectorAll?.('table[data-isa-select]') ?? []) syncSelectAll(table);
  }));
}

// Theme. <html data-theme="light|dark|system">: "system" follows the device until the person uses the switch.
// The choice is kept in localStorage under "isa-theme". To avoid a flash of the wrong theme, also put this
// one-liner in <head>: try{var t=localStorage.getItem('isa-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}
const THEME_KEY = 'isa-theme';
export function isDark() {
  const t = document.documentElement.dataset.theme;
  return t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
}
function syncThemeToggles() {
  for (const b of document.querySelectorAll('[data-isa-theme-toggle]')) b.setAttribute('aria-pressed', String(isDark()));
}
export function setTheme(theme, { remember = true } = {}) {
  document.documentElement.dataset.theme = theme;
  if (remember) { try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage blocked: the choice lasts for this page only */ } }
  syncThemeToggles();
  document.dispatchEvent(new CustomEvent('isa:themechange', { detail: { theme, dark: isDark() } }));
}
let themeWatched = false;
// Keeps every switch right when the mode changes from outside setTheme: a script that sets data-theme,
// or the device changing while data-theme is "system".
function watchTheme() {
  if (themeWatched) return;
  themeWatched = true;
  new MutationObserver(syncThemeToggles).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeToggles);
}
export function initTheme(root = document) {
  try { const saved = localStorage.getItem(THEME_KEY); if (saved) document.documentElement.dataset.theme = saved; } catch { /* no storage */ }
  for (const b of root.querySelectorAll('[data-isa-theme-toggle]')) {
    if (b.dataset.isaReady) continue;
    b.dataset.isaReady = 'true';
    b.addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
  }
  syncThemeToggles();
  watchTheme();
}

export function init(root = document) { initTabs(root); initDialogs(root); initTooltips(root); initToasts(root); initAutocompletes(root); initFilters(root); initPickers(root); initTableSelection(root); initTheme(root); }

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init());
  else init();
}
