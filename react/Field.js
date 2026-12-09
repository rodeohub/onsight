// Onsight: form fields (React). Needs @slacklineinternational/onsight/components.css loaded.
// Docs: docs/components/field.md
// Plain controlled or uncontrolled inputs: works with any form library (spread its field props).
import { createElement as h, forwardRef, Fragment, useId } from 'react';
import { StatusIcon } from './icons.js';
import { Tooltip } from './Tooltip.js';

// labelContent, infoTooltip and messages are shared with Picker.js; index.js does not export them.
export const cx = (...parts) => parts.filter(Boolean).join(' ');

export function labelContent(label, optional) {
  return [h(Fragment, { key: 'l' }, label), optional ? h('span', { key: 'o', className: 'isa-label__optional' }, typeof optional === 'string' ? ` ${optional}` : ' (optional)') : null];
}
// An info button with a tooltip, placed beside the label: a <label> may hold only its own control.
// Named "About <label>" when the label is plain text; pass tooltipLabel otherwise or to translate.
export function infoTooltip(tooltip, tooltipLabel, label) {
  if (!tooltip) return null;
  const name = tooltipLabel ?? (typeof label === 'string' ? `About ${label}` : undefined);
  return h(Tooltip, { key: 't', content: tooltip, label: name });
}
export function messages(id, help, error) {
  return {
    helpEl: help ? h('p', { className: 'isa-help', id: `${id}-help` }, help) : null,
    errorEl: error ? h('p', { className: 'isa-error', id: `${id}-error` }, h(StatusIcon, { name: 'danger' }), error) : null,
    describedBy: cx(help && `${id}-help`, error && `${id}-error`) || undefined,
  };
}

function makeField(displayName, renderControl) {
  const Component = forwardRef(function Field({ label, help, error, optional, inline, tooltip, tooltipLabel, id, className, 'aria-describedby': describedByProp, ...rest }, ref) {
    const autoId = useId();
    const fieldId = id ?? autoId;
    const { helpEl, errorEl, describedBy } = messages(fieldId, help, error);
    const controlProps = {
      ...rest,
      ref,
      id: fieldId,
      'aria-describedby': cx(describedByProp, describedBy) || undefined,
      'aria-invalid': error ? true : rest['aria-invalid'],
    };
    return h(
      'div',
      { className: cx('isa-field', inline && 'isa-field--inline', className) },
      tooltip
        ? h('div', { className: 'isa-label-row' }, h('label', { className: 'isa-label', htmlFor: fieldId }, labelContent(label, optional)), infoTooltip(tooltip, tooltipLabel, label))
        : h('label', { className: 'isa-label', htmlFor: fieldId }, labelContent(label, optional)),
      helpEl,
      renderControl(controlProps),
      errorEl,
    );
  });
  Component.displayName = displayName;
  return Component;
}

export const TextField = makeField('TextField', ({ type = 'text', ...p }) => h('input', { ...p, type, className: 'isa-input' }));
export const TextArea = makeField('TextArea', ({ rows = 3, ...p }) => h('textarea', { ...p, rows, className: 'isa-input' }));
export const FileField = makeField('FileField', (p) => h('input', { ...p, type: 'file', className: 'isa-input' }));
export const SelectField = makeField('SelectField', ({ children, ...p }) => h('span', { className: 'isa-select' }, h('select', p, children)));

function makeCheck(displayName, type) {
  const Component = forwardRef(function Check({ label, className, children, error, ...rest }, ref) {
    const autoId = useId();
    // A radio error belongs to the whole group, so only a checkbox shows its own.
    const message = type === 'checkbox' ? error : null;
    if (type === 'radio' && error && typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production') {
      console.error('[isa] Radio: put the error on the Fieldset around the group, not on one radio.');
    }
    const errorId = `${rest.id ?? autoId}-error`;
    const inputProps = message
      ? { ...rest, 'aria-invalid': true, 'aria-describedby': cx(rest['aria-describedby'], errorId) }
      : rest;
    // Always a fragment: changing the outer element when an error appears would remount the input
    // and lose focus and the checked state. The message stays outside the label, so it is not part of its name.
    return h(
      Fragment,
      null,
      h('label', { className: cx('isa-check', className) }, h('input', { ...inputProps, ref, type }), h('span', null, label ?? children)),
      message ? h('p', { className: 'isa-error', id: errorId }, h(StatusIcon, { name: 'danger' }), message) : null,
    );
  });
  Component.displayName = displayName;
  return Component;
}
export const Checkbox = makeCheck('Checkbox', 'checkbox');
export const Radio = makeCheck('Radio', 'radio');

export const Fieldset = forwardRef(function Fieldset({ legend, help, error, optional, tooltip, tooltipLabel, id, className, children, 'aria-describedby': describedByProp, ...rest }, ref) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const { helpEl, errorEl, describedBy } = messages(fieldId, help, error);
  return h(
    'fieldset',
    // With a tooltip the button sits inside the legend, so the group is named by the legend text alone.
    { ...rest, ref, id: fieldId, className: cx('isa-fieldset', className), 'aria-describedby': cx(describedByProp, describedBy) || undefined, 'aria-labelledby': tooltip ? `${fieldId}-legend` : rest['aria-labelledby'] },
    tooltip
      ? h('legend', { className: 'isa-label isa-label-row' }, h('span', { id: `${fieldId}-legend` }, labelContent(legend, optional)), infoTooltip(tooltip, tooltipLabel, legend))
      : h('legend', { className: 'isa-label' }, labelContent(legend, optional)),
    helpEl,
    children,
    errorEl,
  );
});
