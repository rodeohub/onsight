// Onsight: Table (React). Needs @slacklineinternational/onsight/components.css loaded.
// Docs: docs/components/table.md
// Presentation only: sorting, filtering and paging of the data are done by the project
// (plain code or a library such as TanStack Table); this component shows the result.
import { createElement as h, useId } from 'react';

const cx = (...parts) => parts.filter(Boolean).join(' ');
const sortIcon = h(
  'svg',
  { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
  h('path', { d: 'M12 19V5M6 11l6-6 6 6' }),
);

const defaultLabels = { selectAll: 'Select all rows', selectRow: (name) => `Select ${name}` };

export function Table({ columns, rows, caption, captionHidden = false, sort, onSortChange, rowKey, rowClassName, selectable = false, selectedRows = [], onSelectionChange, rowLabel, labels, compact = false, stickyFirst = false, className, ...rest }) {
  const captionId = useId();
  const L = { ...defaultLabels, ...labels };
  const dev = typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production';
  if (dev && selectable && !rowKey) console.error('[isa] Table: selectable needs rowKey, so a selection follows the row through sorting and paging.');
  // Selection is by row key, so rows selected on other pages stay selected.
  const ids = rows.map((row, index) => (rowKey ? rowKey(row, index) : index));
  const selected = new Set(selectedRows);
  const selectedHere = ids.filter((id) => selected.has(id)).length;
  const allSelected = ids.length > 0 && selectedHere === ids.length;
  const mixed = selectedHere > 0 && !allSelected;
  const change = (next) => onSelectionChange && onSelectionChange(next);
  const toggleAll = () => change(allSelected ? selectedRows.filter((id) => !ids.includes(id)) : [...selectedRows, ...ids.filter((id) => !selected.has(id))]);
  const toggle = (id) => change(selected.has(id) ? selectedRows.filter((x) => x !== id) : [...selectedRows, id]);
  const headerCol = columns.find((col) => col.rowHeader);
  const nameOf = (row, index) => {
    if (rowLabel) return rowLabel(row, index);
    const value = headerCol ? row[headerCol.key] : undefined;
    return typeof value === 'string' || typeof value === 'number' ? String(value) : `row ${index + 1}`;
  };
  // A checkbox in a label that fills the 44px cell; the visually hidden text names it.
  const checkbox = (props, name) => h('label', { className: 'isa-table__check' }, h('input', { type: 'checkbox', ...props }), h('span', { className: 'isa-visually-hidden' }, name));
  if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production' && !caption && !rest['aria-label'] && !rest['aria-labelledby']) {
    console.error('[isa] Table: give the table a caption (or aria-label).');
  }
  const nextSort = (key) => onSortChange && onSortChange({ key, direction: sort && sort.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending' });
  const cellClass = (col) => (col.align === 'right' ? 'isa-table__num' : undefined);

  return h(
    'div',
    { className: 'isa-table-wrap', role: 'region', tabIndex: 0, 'aria-labelledby': caption ? captionId : rest['aria-labelledby'], 'aria-label': caption ? undefined : rest['aria-label'] },
    h(
      'table',
      { className: cx('isa-table', compact && 'isa-table--compact', stickyFirst && 'isa-table--sticky-first', className) },
      caption ? h('caption', { id: captionId, className: captionHidden ? 'isa-visually-hidden' : undefined }, caption) : null,
      h(
        'thead',
        null,
        h(
          'tr',
          null,
          selectable
            ? h('th', { key: '__select', scope: 'col', className: 'isa-table__select' },
                checkbox({
                checked: allSelected,
                disabled: ids.length === 0,
                // A click clears the browser's mixed state. Put it back first, in case the selection does not
                // change (no handler, or the project refuses it) and nothing re-renders; a re-render, even a
                // synchronous one inside toggleAll, then sets the new state through the ref.
                onChange: (e) => { e.target.indeterminate = mixed; toggleAll(); },
                ref: (el) => { if (el) el.indeterminate = mixed; },
              }, L.selectAll))
            : null,
          columns.map((col) =>
            h(
              'th',
              { key: col.key, scope: 'col', className: cellClass(col), style: col.width ? { width: col.width } : undefined, 'aria-sort': col.sortable ? (sort && sort.key === col.key ? sort.direction : 'none') : undefined },
              col.sortable ? h('button', { type: 'button', className: 'isa-table__sort', onClick: () => nextSort(col.key) }, col.header, sortIcon) : col.header,
            ),
          ),
        ),
      ),
      h(
        'tbody',
        null,
        rows.map((row, index) =>
          h(
            'tr',
            { key: ids[index], className: (rowClassName && rowClassName(row, index)) || undefined },
            selectable
              ? h('td', { key: '__select', className: 'isa-table__select' }, checkbox({ checked: selected.has(ids[index]), onChange: () => toggle(ids[index]) }, L.selectRow(nameOf(row, index))))
              : null,
            columns.map((col) => {
              const content = col.render ? col.render(row, index) : row[col.key];
              return col.rowHeader ? h('th', { key: col.key, scope: 'row', className: cellClass(col) }, content) : h('td', { key: col.key, className: cellClass(col) }, content);
            }),
          ),
        ),
      ),
    ),
  );
}
