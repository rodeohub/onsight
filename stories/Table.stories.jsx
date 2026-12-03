import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Badge, Table } from '../react/index.js';

// Placeholder athletes, not real data.
const athletes = [
  { id: 'a1', rank: 1, name: 'Athlete 1', country: 'Czechia', discipline: 'Freestyle Highline', points: 1240, status: 'Confirmed' },
  { id: 'a2', rank: 2, name: 'Athlete 2', country: 'Brazil', discipline: 'Speed Highline', points: 1185, status: 'Confirmed' },
  { id: 'a3', rank: 3, name: 'Athlete 3', country: 'Germany', discipline: 'Freestyle Highline', points: 990, status: 'Pending' },
];
const columns = [
  { key: 'rank', header: 'Rank', align: 'right' },
  { key: 'name', header: 'Athlete', rowHeader: true, render: (r) => <a href={`#${r.id}`}>{r.name}</a> },
  { key: 'country', header: 'Country' },
  { key: 'points', header: 'Points', align: 'right', render: (r) => r.points.toLocaleString('en') },
];
const wide = [
  ...columns,
  { key: 'discipline', header: 'Discipline' },
  { key: 'club', header: 'Club', render: () => 'Slackline Club Example' },
  { key: 'status', header: 'Status', render: (r) => <Badge color={r.status === 'Confirmed' ? 'success' : 'neutral'}>{r.status}</Badge> },
];

export default {
  title: 'Components/Table',
  component: Table,
  args: { caption: 'Freestyle Highline ranking, women', columns, rows: athletes, rowKey: (r) => r.id },
  decorators: [(Story) => <div style={{ maxWidth: 720 }}><Story /></div>],
};

export const Default = {};
export const Compact = { args: { compact: true } };
export const CaptionHidden = { args: { captionHidden: true } };

// The project sorts; the table shows the state and asks for the next one.
function Sortable(args) {
  const [sort, setSort] = useState({ key: 'rank', direction: 'ascending' });
  const rows = [...athletes].sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : -1) * (sort.direction === 'ascending' ? 1 : -1));
  return <Table {...args} rows={rows} sort={sort} onSortChange={setSort} columns={columns.map((c) => ({ ...c, sortable: c.key === 'rank' || c.key === 'points' }))} />;
}
export const SortableColumns = {
  render: (args) => <Sortable {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const points = canvas.getByRole('button', { name: 'Points' });
    await expect(points.closest('th')).toHaveAttribute('aria-sort', 'none');
    await userEvent.click(points);
    await expect(points.closest('th')).toHaveAttribute('aria-sort', 'ascending');
    await userEvent.click(points);
    await expect(points.closest('th')).toHaveAttribute('aria-sort', 'descending');
  },
};

// At 360px the wrapper scrolls sideways; the first column stays in view.
export const ManyColumnsOnPhone = {
  args: { columns: wide, stickyFirst: true },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
};
export const LongText = {
  args: {
    rows: [{ ...athletes[0], name: 'Athlete with a very long name that has to wrap onto several lines in a narrow column' }, ...athletes.slice(1)],
    columns: [...columns, { key: 'discipline', header: 'Discipline and category of the contest' }],
  },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
};
export const Empty = { args: { rows: [] } };
export const ColumnWidths = { args: { columns: columns.map((c) => (c.key === 'name' ? { ...c, width: '50%' } : c)) } };

// Row selection: the project keeps the list of selected row keys.
function Selectable({ initial = [], ...args }) {
  const [selected, setSelected] = useState(initial);
  return (
    <>
      <p role="status">{selected.length} selected</p>
      <Table {...args} selectable selectedRows={selected} onSelectionChange={setSelected} />
    </>
  );
}
export const SelectableRows = {
  render: (args) => <Selectable {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const all = canvas.getByRole('checkbox', { name: 'Select all rows' });
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select Athlete 2' }));
    await expect(all).toBePartiallyChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('1 selected');
    await userEvent.click(all);
    await expect(all).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('3 selected');
    await userEvent.click(all);
    await expect(all).not.toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('0 selected');
  },
};
export const SelectableStickyOnPhone = {
  args: { columns: wide, stickyFirst: true, initial: ['a1'] },
  render: (args) => <Selectable {...args} />,
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
};
export const SelectableEmpty = { args: { rows: [] }, render: (args) => <Selectable {...args} /> };
export const DarkMode = { args: { columns: wide, initial: ['a2'] }, globals: { theme: 'dark' }, render: (args) => <Selectable {...args} /> };
