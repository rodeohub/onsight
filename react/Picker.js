'use client';
// Onsight: MultiSelectField and MenuSelectField (React). Needs @slacklineinternational/onsight/components.css loaded.
// Docs: docs/components/picker.md
// A button that looks like a select opens a panel of native checkboxes (pick several) or radios (pick one,
// options may have icons). Controlled: pass value and onChange.
import { createElement as h, forwardRef, Fragment, useCallback, useEffect, useId, useRef, useState } from 'react';
import { cx, infoTooltip, labelContent, messages } from './Field.js';

function makePicker(displayName, type) {
  const multiple = type === 'checkbox';
  const Component = forwardRef(function Picker(
    { label, options, value, onChange, placeholder, labels, help, error, optional, tooltip, tooltipLabel, name, disabled, id, className, 'aria-describedby': describedByProp, ...rest },
    ref,
  ) {
    const autoId = useId();
    const fieldId = id ?? autoId;
    const labelId = `${fieldId}-label`;
    const panelId = `${fieldId}-panel`;
    const [open, setOpen] = useState(false);
    const boxRef = useRef(null);
    const panelRef = useRef(null);
    const buttonRef = useRef(null);
    const setButton = useCallback((el) => { buttonRef.current = el; if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; }, [ref]);
    const picked = multiple ? options.filter((o) => (value ?? []).includes(o.value)) : options.filter((o) => o.value === value);
    const count = (labels && labels.count) || ((n) => `${n} selected`);
    const empty = placeholder ?? (multiple ? 'None selected' : 'Choose');

    const close = (focusButton) => { setOpen(false); if (focusButton) buttonRef.current?.focus(); };
    // On open, move focus to the picked option (or the first) so the keyboard is in the list.
    useEffect(() => {
      if (!open) return;
      const inputs = [...(panelRef.current?.querySelectorAll('input:not(:disabled)') ?? [])];
      (inputs.find((i) => i.checked) ?? inputs[0])?.focus();
      // The field's own <label> counts as inside: it forwards a click to the button, which would reopen it.
      const outside = (e) => { if (!boxRef.current?.contains(e.target) && !e.target.closest?.(`label[for="${CSS.escape(fieldId)}"]`)) setOpen(false); };
      document.addEventListener('pointerdown', outside);
      return () => document.removeEventListener('pointerdown', outside);
    }, [open]);

    const toggle = (option) => {
      if (multiple) {
        const current = value ?? [];
        onChange?.(current.includes(option.value) ? current.filter((v) => v !== option.value) : [...current, option.value]);
      } else onChange?.(option.value, option);
    };
    const icon = (o) => (o.icon ? h('span', { className: 'isa-picker__icon', 'aria-hidden': true }, o.icon) : null);
    const summary =
      picked.length === 0 ? empty
      : picked.length === 1 ? [h(Fragment, { key: 'i' }, icon(picked[0])), h(Fragment, { key: 'l' }, picked[0].label)]
      : count(picked.length);
    const { helpEl, errorEl, describedBy } = messages(fieldId, help, error);
    const labelEl = h('label', { className: 'isa-label', id: labelId, htmlFor: fieldId }, labelContent(label, optional));

    return h(
      'div',
      { className: cx('isa-field', className) },
      tooltip ? h('div', { className: 'isa-label-row' }, labelEl, infoTooltip(tooltip, tooltipLabel, label)) : labelEl,
      helpEl,
      h(
        'div',
        {
          ref: boxRef,
          className: cx('isa-picker', error && 'isa-picker--invalid'),
          // Tab away closes. Only when focus lands somewhere: Safari and Firefox on macOS do not focus a clicked
          // box or button (relatedTarget null), and the outside press handles clicks.
          onBlur: (e) => { if (e.relatedTarget && !boxRef.current?.contains(e.relatedTarget)) setOpen(false); },
          // Escape anywhere in the picker, also on the button when no option can take focus.
          onKeyDown: (e) => { if (open && e.key === 'Escape') { e.preventDefault(); close(true); } },
        },
        h(
          'button',
          {
            ...rest,
            ref: setButton,
            type: 'button',
            id: fieldId,
            className: 'isa-picker__button',
            disabled,
            'aria-expanded': open,
            'aria-controls': panelId,
            // Name: the label, then the current choice ("Discipline Speed Highline"). Not the button itself:
            // a button that names itself would get only its <label> text.
            'aria-labelledby': `${labelId} ${fieldId}-value`,
            'aria-describedby': cx(describedByProp, describedBy) || undefined,
            onClick: () => setOpen((o) => !o),
            onKeyDown: (e) => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !open) { e.preventDefault(); setOpen(true); } },
          },
          h('span', { id: `${fieldId}-value`, className: cx('isa-picker__value', picked.length === 0 && 'isa-picker__value--placeholder') }, summary),
        ),
        h(
          'div',
          {
            ref: panelRef,
            className: 'isa-picker__panel',
            id: panelId,
            hidden: !open,
            onKeyDown: (e) => { if (e.key === 'Enter') { e.preventDefault(); close(true); } },
            // A press keeps focus where it is (labels are not focusable); the click then focuses the box.
            onPointerDown: (e) => e.preventDefault(),
          },
          h(
            'fieldset',
            { className: 'isa-picker__options' },
            h('legend', { className: 'isa-visually-hidden' }, label),
            options.map((o) =>
              h(
                'label',
                { key: o.value, className: 'isa-check isa-picker__option' },
                h('input', {
                  type,
                  name: name ?? (multiple ? undefined : `${fieldId}-options`),
                  value: o.value,
                  disabled: o.disabled,
                  checked: picked.includes(o),
                  onChange: () => toggle(o),
                  // A pick with the pointer closes a menu; arrow keys move through radios without closing.
                  onClick: (e) => { if (!multiple && e.detail > 0) close(true); else e.currentTarget.focus(); },
                }),
                h('span', null, icon(o), o.label),
              ),
            ),
          ),
        ),
      ),
      errorEl,
    );
  });
  Component.displayName = displayName;
  return Component;
}

// value: array of picked option values. onChange(values).
export const MultiSelectField = makePicker('MultiSelectField', 'checkbox');
// value: the picked option's value ('' for none). onChange(value, option).
export const MenuSelectField = makePicker('MenuSelectField', 'radio');
