'use client';
// Onsight: Autocomplete (React). Needs @slacklineinternational/onsight/components.css loaded.
// Docs: docs/components/autocomplete.md
import { createElement as h, forwardRef, useEffect, useId, useRef, useState } from 'react';
import { StatusIcon } from './icons.js';

const cx = (...parts) => parts.filter(Boolean).join(' ');

function highlight(label, query) {
  const at = query ? label.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return label;
  return [label.slice(0, at), h('mark', { key: 'm' }, label.slice(at, at + query.length)), label.slice(at + query.length)];
}

// options: [{ value, label }]. value: the selected option's value. onChange(value, option) fires on pick ('' when the text is cleared).
// allowCustomValue: text that matches no option counts too. onChange(text, null) while typing; text equal to an option's label picks that option.
// For options loaded from a server: pass onInputChange and filter={false}, and set `options` to the results.
export const Autocomplete = forwardRef(function Autocomplete(
  { label, help, error, optional, options, value = '', onChange, onInputChange, filter = true, noResultsText = 'No matches', allowCustomValue = false, name, id, className, onKeyDown, onBlur, 'aria-describedby': describedByProp, ...rest },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const listId = `${fieldId}-list`;
  const labelOf = (v) => options.find((o) => o.value === v)?.label ?? '';
  // What the field shows for a value: the option's label, or the value itself when custom text is allowed.
  const display = (v) => labelOf(v) || (allowCustomValue ? v : '');
  const [text, setText] = useState(() => display(value));
  const [typed, setTyped] = useState(false); // typing filters the list; after a pick or an outside change it shows everything
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // The last value this component sent to onChange, so its own changes do not overwrite what is being typed.
  const emitted = useRef(null);
  const emit = (next, option) => { emitted.current = next; onChange?.(next, option); };
  // Follow the value when it changes from outside (a form reset, for example).
  useEffect(() => {
    const own = value === emitted.current;
    emitted.current = null;
    if (!own) { setText(display(value)); setTyped(false); }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  const query = text.trim();
  const shown = filter && query && typed ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())) : options;
  const pick = (option) => { setText(option.label); setTyped(false); setOpen(false); setActive(-1); emit(option.value, option); };
  const describedBy = cx(describedByProp, help && `${fieldId}-help`, error && `${fieldId}-error`) || undefined;

  return h(
    'div',
    { className: cx('isa-field', className) },
    h('label', { className: 'isa-label', htmlFor: fieldId }, label, optional ? h('span', { className: 'isa-label__optional' }, typeof optional === 'string' ? ` ${optional}` : ' (optional)') : null),
    help ? h('p', { className: 'isa-help', id: `${fieldId}-help` }, help) : null,
    h(
      'div',
      { className: 'isa-autocomplete' },
      h('input', {
        ...rest,
        ref,
        id: fieldId,
        className: 'isa-input',
        type: 'text',
        role: 'combobox',
        autoComplete: 'off',
        'aria-expanded': open && shown.length > 0,
        'aria-controls': listId,
        'aria-autocomplete': 'list',
        'aria-activedescendant': open && active >= 0 && shown[active] ? `${listId}-${active}` : undefined,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : rest['aria-invalid'],
        value: text,
        onChange: (e) => {
          setText(e.target.value);
          setTyped(true);
          setOpen(true);
          setActive(-1);
          onInputChange?.(e.target.value);
          if (allowCustomValue) {
            const custom = e.target.value.trim();
            const match = options.find((o) => o.label.toLowerCase() === custom.toLowerCase());
            const next = match ? match.value : custom;
            if (next !== value) emit(next, match ?? null);
          } else if (value !== '') emit('', null);
        },
        onClick: () => setOpen(true),
        onBlur: (e) => { setOpen(false); setActive(-1); onBlur?.(e); },
        onKeyDown: (e) => {
          onKeyDown?.(e);
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(true);
            if (shown.length) setActive((i) => (e.key === 'ArrowDown' ? (i + 1) % shown.length : (i - 1 + shown.length) % shown.length));
          } else if (e.key === 'Enter' && open && shown[active]) { e.preventDefault(); pick(shown[active]); }
          else if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false); setActive(-1); }
        },
      }),
      name ? h('input', { type: 'hidden', name, value }) : null,
      h(
        'ul',
        { className: 'isa-autocomplete__list', id: listId, role: 'listbox', 'aria-label': typeof label === 'string' ? label : undefined, hidden: !(open && shown.length > 0), onPointerDown: (e) => e.preventDefault() },
        shown.map((o, i) =>
          h('li', { key: o.value, id: `${listId}-${i}`, role: 'option', 'aria-selected': o.value === value, className: cx('isa-autocomplete__option', i === active && 'is-active'), onClick: () => pick(o) }, h('span', null, highlight(o.label, typed ? query : ''))),
        ),
      ),
      h('p', { className: 'isa-autocomplete__empty', role: 'status', hidden: !(!allowCustomValue && open && query && shown.length === 0) }, noResultsText),
    ),
    error ? h('p', { className: 'isa-error', id: `${fieldId}-error` }, h(StatusIcon, { name: 'danger' }), error) : null,
  );
});
