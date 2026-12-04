# Table

## 1. Metadata
- Status: draft (first version, 0.6.0)
- Source: `components/table.css`, `react/Table.js`
- Origin: extracted from the Slackline Sport Hub (`src/ui/Table`) and adapted
- Live examples: `components/table.examples.html` (rendered in `dist/preview.html`)

## 2. Overview
Rows of comparable data: rankings, results, lists of events or people.

The system provides the look, the markup and the sort buttons. It does not sort, filter or page the data: the project does that (plain code or a library such as TanStack Table) and passes the resulting rows.

Not for: layout, or a list where each item is a small story (use Cards). Paging and filters are separate: [Pagination](pagination.md) and [Filters](filters.md).

## 3. Anatomy
Scrolling wrapper with a border, caption, header row, body rows. Optional: sort buttons in headers, right-aligned number columns, a row header cell that names each row, a checkbox column for selecting rows.

## 4. Tokens used
Component locals: `--isa-table-color-header-bg`, `--isa-table-color-header-fg`, `--isa-table-color-row-hover-bg`, `--isa-table-color-border`. Shared: `selected.bg`, `field.accent`, `text.default`, `text.link`, `surface.default`, `radius.lg`, `space.2` to `space.4`, `z.sticky`.

## 5. API
HTML:
- `<div class="isa-table-wrap" role="region" aria-labelledby="caption-id" tabindex="0">` around `<table class="isa-table">` with a `<caption id="caption-id">`.
- Header cells `<th scope="col">`; the cell naming the row `<th scope="row">`.
- Numbers: class `isa-table__num` on the header and the cells (right-aligned, equal-width digits).
- Sortable column: `<th aria-sort="ascending|descending|none">` containing `<button class="isa-table__sort">Label <svg ...></button>`.
- Modifiers on the table: `isa-table--compact`, `isa-table--sticky-first`.
- Selectable rows: a first cell `<th scope="col" class="isa-table__select">` and `<td class="isa-table__select">` in each row, holding `<label class="isa-table__check"><input type="checkbox"> <span class="isa-visually-hidden">Select [row name]</span></label>`. A row with a checked box is highlighted. Add `data-isa-select` to the `<table>` and load `dist/isa.js` so the header box selects or clears all rows. With `isa-table--sticky-first`, the checkbox column and the column after it stay in view.

React: `import { Table } from "@slacklineinternational/onsight/react"`.

| Prop | Type |
| --- | --- |
| `columns` | `{ key, header, align?, sortable?, rowHeader?, render?, width? }[]` |
| `rows` | data objects, already sorted and paged |
| `caption` | names the table (required, or `aria-label`) |
| `captionHidden` | keep the caption for screen readers only |
| `sort`, `onSortChange` | `{ key, direction }`; clicking a sortable header calls `onSortChange` with the next state |
| `rowKey` | `(row, index) => key` |
| `rowClassName` | `(row, index) => string`: a class for the row's `<tr>` |
| `selectable` | adds the checkbox column, with a select-all box in the header. Needs `rowKey` |
| `selectedRows`, `onSelectionChange` | the keys (from `rowKey`) of the selected rows; a box change calls `onSelectionChange` with the new list. Keys are compared exactly: `1` and `"1"` are different, so keep the type `rowKey` returns (convert keys read from a URL) |
| `rowLabel` | `(row, index) => string`: the row's name for its box ("Select [name]"). Default: the value of the `rowHeader` column |
| `labels` | `{ selectAll, selectRow: (name) => string }`, for translation |
| `compact`, `stickyFirst` | booleans |

## 6. States
Row hover. Selected row (highlighted, box checked). Header box checked when all rows on the page are selected, mixed when some are. Sorted column (dark label, full arrow, arrow turned for descending). Focus on sort buttons and on the scrolling wrapper.

## 7. Accessibility
- Every table has a caption (or label) that says what it shows.
- Use real `<th>` cells with `scope`, so screen readers announce the column and row for each value.
- On phones the table scrolls sideways inside its wrapper. The wrapper is focusable so keyboard users can scroll it. Use `isa-table--sticky-first` when the first column names the row.
- Sort state is on the `<th>` (`aria-sort`), the control is a button with the column name.
- Do not hide columns on phones without another way to reach the data.
- Rows are not clickable as a whole: put a link on the cell that names the row. To select rows, use the checkbox column, not a click on the row.
- Each row box is named after its row ("Select [Athlete 5]"), so a screen reader user knows which row it selects. The highlight only repeats what the box says. The header box selects the rows on the current page.
- Say how many rows are selected next to the actions for them ("3 selected"), in an element with `role="status"`.

## 8. Example
```jsx
<Table caption="Freestyle Highline ranking, women" sort={sort} onSortChange={setSort} rowKey={(r) => r.id}
  columns={[
    { key: "rank", header: "Rank", align: "right", sortable: true },
    { key: "name", header: "Athlete", rowHeader: true, render: (r) => <a href={`/athletes/${r.id}`}>{r.name}</a> },
    { key: "country", header: "Country" },
    { key: "points", header: "Points", align: "right", sortable: true },
  ]}
  rows={sortedRows} />
```
Column width: `width` takes CSS such as `"12rem"` or `"30%"` and is set on the header cell. It is a preference, not an exact size. With spare room the column can come out wider; on narrow screens it gets only what the other columns leave, which can be much less; and header text, which does not wrap, can widen it. In HTML, set the same on the `<th>`.

Rows that belong together (several contests of one event): give the row a class and remove its line in your own CSS.
```jsx
<Table ... rows={contests}
  rowClassName={(row, i) => (contests[i + 1]?.eventId === row.eventId ? "same-event" : undefined)} />
```
```css
.same-event > * { border-bottom: 0; }
```
Keep this rule outside any cascade layer, or in a layer after `components`: in `@layer base` it would lose to the table styles. Keep the event name in every row, so the grouping never depends on the lines alone.

Selectable rows: the project keeps the selection, as a list of row keys. Rows selected on other pages stay in the list; the header box selects or clears the rows shown. Put the actions for the selection above the table.
```jsx
const [selected, setSelected] = useState([]);
<p role="status">{selected.length} selected</p>
<Button variant="neutral" disabled={!selected.length} onClick={() => exportRows(selected)}>Export</Button>
<Table caption="Registrations" rowKey={(r) => r.id} selectable selectedRows={selected} onSelectionChange={setSelected}
  columns={[{ key: "name", header: "Athlete", rowHeader: true }, { key: "country", header: "Country" }]} rows={pageRows} />
```

For HTML markup see `components/table.examples.html`.

## 9. Related
Changes from the Sport Hub version: the Sport Hub Table is a full data grid built on TanStack Table (sorting, pagination, filters inside the component); the system Table is presentation only, and the Sport Hub would keep TanStack for the logic and render through this component or its classes. Also new: caption, row headers, `aria-sort` on headers with real buttons, a focusable scroll region, a sticky first column, tabular numbers. Pagination, `TableFilters` and `TableFilterFields` stay in the Sport Hub for now.
