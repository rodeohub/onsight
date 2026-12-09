'use client';
// Onsight: Tabs (React). Needs @slacklineinternational/onsight/components.css loaded.
// Docs: docs/components/tabs.md
import { createElement as h, useEffect, useId, useRef, useState } from 'react';

export function Tabs({ tabs, value, defaultValue, onChange, onKeyDown: projectKeyDown, variant = 'underline', size = 'medium', className, panelClassName, ...rest }) {
  const baseId = useId();
  const refs = useRef({});
  const enabled = tabs.filter((t) => !t.disabled);
  // A defaultValue that is missing or disabled falls back to the first enabled tab.
  const [internal, setInternal] = useState(enabled.some((t) => t.id === defaultValue) ? defaultValue : enabled[0]?.id);
  const current = value !== undefined ? value : internal;
  const selected = value === undefined && !enabled.some((t) => t.id === current) ? enabled[0]?.id : current;
  // One tab must stay reachable with the Tab key, also when the selected one is disabled or unknown.
  const tabbable = enabled.some((t) => t.id === selected) ? selected : enabled[0]?.id;
  const hasPanels = tabs.some((t) => t.content !== undefined);

  if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production' && !rest['aria-label'] && !rest['aria-labelledby']) {
    console.error('[isa] Tabs: give the tab list a name with aria-label or aria-labelledby.');
  }

  // On load, bring the selected tab into view by moving the row only (the page does not jump).
  useEffect(() => {
    const tab = refs.current[selected];
    const row = tab?.parentElement;
    if (!row) return;
    const t = tab.getBoundingClientRect(), r = row.getBoundingClientRect();
    if (t.left < r.left) row.scrollLeft += t.left - r.left;
    else if (t.right > r.right) row.scrollLeft += t.right - r.right;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = (id, focus) => {
    if (value === undefined) setInternal(id);
    if (id !== selected && onChange) onChange(id);
    const el = refs.current[id];
    if (focus && el) {
      el.focus();
      el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
  };
  const onKeyDown = (event) => {
    if (projectKeyDown) projectKeyDown(event);
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    // Move from the tab that has focus, not from `value`, so a parent that does not update `value` still works.
    const i = enabled.findIndex((t) => refs.current[t.id] === event.target.closest?.('[role="tab"]'));
    if (i < 0) return;
    const next = {
      ArrowRight: enabled[(i + 1) % enabled.length],
      ArrowLeft: enabled[(i - 1 + enabled.length) % enabled.length],
      Home: enabled[0],
      End: enabled[enabled.length - 1],
    }[event.key];
    if (next) {
      event.preventDefault();
      select(next.id, true);
    }
  };

  const list = h(
    'div',
    {
      ...rest,
      role: 'tablist',
      className: ['isa-tabs', variant === 'pill' && 'isa-tabs--pill', size === 'large' && 'isa-tabs--large', className].filter(Boolean).join(' '),
      onKeyDown,
    },
    tabs.map((tab) =>
      h(
        'button',
        {
          key: tab.id,
          ref: (el) => { refs.current[tab.id] = el; },
          type: 'button',
          role: 'tab',
          id: `${baseId}-tab-${tab.id}`,
          className: 'isa-tab',
          'aria-selected': tab.id === selected,
          'aria-controls': hasPanels ? `${baseId}-panel-${tab.id}` : undefined,
          tabIndex: tab.id === tabbable ? 0 : -1,
          disabled: tab.disabled || undefined,
          onClick: () => select(tab.id, false),
        },
        tab.label,
      ),
    ),
  );
  if (!hasPanels) return list;
  return h(
    'div',
    null,
    list,
    tabs.map((tab) =>
      h(
        'div',
        {
          key: tab.id,
          role: 'tabpanel',
          id: `${baseId}-panel-${tab.id}`,
          'aria-labelledby': `${baseId}-tab-${tab.id}`,
          className: ['isa-tabpanel', panelClassName].filter(Boolean).join(' '),
          hidden: tab.id !== selected,
          tabIndex: 0,
        },
        tab.content,
      ),
    ),
  );
}
