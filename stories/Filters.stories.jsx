import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Autocomplete, Button, EmptyState, Filters, SelectField, TextField } from '../react/index.js';

// Filters is layout only: the values and the filtering below are mock logic that a project owns.
// It has no disabled state of its own.

// Placeholder athletes, not real data.
const athletes = [
  { id: 'a1', name: 'Athlete 1', country: 'BRA', discipline: 'Freestyle Highline' },
  { id: 'a2', name: 'Athlete 2', country: 'BRA', discipline: 'Speed Highline' },
  { id: 'a3', name: 'Athlete 3', country: 'SUI', discipline: 'Freestyle Highline' },
  { id: 'a4', name: 'Athlete 4', country: 'AUT', discipline: 'Trickline' },
];
const countries = [
  { value: 'AUT', label: 'Austria' },
  { value: 'BRA', label: 'Brazil' },
  { value: 'SUI', label: 'Switzerland' },
];
const empty = { name: '', discipline: '', country: '' };
const shortLabels = { name: 'Name', discipline: 'Discipline', country: 'Country' };

// activeCount comes from the values, and onReset clears them.
function Demo({ initialValues, fieldLabels = shortLabels, onReset, ...args }) {
  const [values, setValues] = useState({ ...empty, ...initialValues });
  const set = (key) => (value) => setValues((current) => ({ ...current, [key]: value }));
  const reset = () => setValues(empty);
  const shown = athletes.filter(
    (a) =>
      a.name.toLowerCase().includes(values.name.trim().toLowerCase()) &&
      (!values.discipline || a.discipline === values.discipline) &&
      (!values.country || a.country === values.country),
  );
  return (
    <>
      <Filters
        {...args}
        activeCount={Object.values(values).filter(Boolean).length}
        onReset={onReset && (() => { reset(); onReset(); })}
      >
        <TextField label={fieldLabels.name} type="search" value={values.name} onChange={(e) => set('name')(e.target.value)} />
        <SelectField label={fieldLabels.discipline} value={values.discipline} onChange={(e) => set('discipline')(e.target.value)}>
          <option value="">All</option>
          <option>Freestyle Highline</option>
          <option>Speed Highline</option>
          <option>Trickline</option>
        </SelectField>
        <Autocomplete label={fieldLabels.country} options={countries} value={values.country} onChange={set('country')} />
      </Filters>
      <p role="status">Showing {shown.length} of {athletes.length} athletes</p>
      {shown.length > 0 ? (
        <ul>{shown.map((a) => <li key={a.id}>{a.name}, {a.discipline}</li>)}</ul>
      ) : (
        <EmptyState titleAs="h2" title="No athletes match" actions={<Button variant="secondary" onClick={reset}>Clear filters</Button>}>
          Try another name, discipline or country.
        </EmptyState>
      )}
    </>
  );
}

export default {
  title: 'Components/Filters',
  component: Filters,
  args: { label: 'Filter athletes', onReset: fn() },
  render: (args) => <Demo {...args} />,
  // Room for the Autocomplete list.
  decorators: [(Story) => <div style={{ minHeight: 560 }}><Story /></div>],
  parameters: {
    viewport: {
      options: {
        phone: { name: 'Phone 360', styles: { width: '360px', height: '740px' } },
        desktop: { name: 'Desktop 1024', styles: { width: '1024px', height: '740px' } },
      },
    },
  },
};

const phone = { viewport: { value: 'phone' } };
const desktop = { viewport: { value: 'desktop' } };

// By class: a role query cannot name an element that is not displayed (the toggle from 640px, the closed group).
const parts = (canvasElement) => ({
  toggle: canvasElement.querySelector('.isa-filters__toggle'),
  group: canvasElement.querySelector('.isa-filters__fields'),
});
// Proves that the phone media query is in effect.
async function expectPhone(toggle) {
  await expect(window.innerWidth).toBeLessThanOrEqual(360);
  await expect(toggle).toBeVisible();
}
const noSidewaysScroll = () => expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);

// From 640px the toggle is gone and the fields are always shown, in a row.
export const Default = {
  globals: desktop,
  play: async ({ canvas, canvasElement }) => {
    const { toggle, group } = parts(canvasElement);
    await expect(window.innerWidth).toBeGreaterThanOrEqual(640);
    await expect(toggle).not.toBeVisible();
    await expect(group).toBeVisible();
    await expect(group).toHaveAccessibleName('Filter athletes');
    const name = canvas.getByRole('searchbox', { name: 'Name' }).getBoundingClientRect();
    const discipline = canvas.getByRole('combobox', { name: 'Discipline' }).getBoundingClientRect();
    await expect(discipline.left).toBeGreaterThan(name.right);
    await expect(canvas.getByRole('status')).toHaveTextContent('Showing 4 of 4 athletes');
  },
};

export const WithActiveFilters = {
  args: { initialValues: { discipline: 'Freestyle Highline', country: 'BRA' } },
  globals: phone,
  play: async ({ canvas, canvasElement }) => {
    const { toggle, group } = parts(canvasElement);
    await expectPhone(toggle);
    // The count is readable while the fields are closed.
    await expect(toggle).toHaveAccessibleName('Filters (2)');
    await expect(group).not.toBeVisible();
    await expect(canvas.getByRole('status')).toHaveTextContent('Showing 1 of 4 athletes');
  },
};

export const CollapsedOnPhone = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const { toggle, group } = parts(canvasElement);
    await expectPhone(toggle);
    await expect(toggle).toHaveAccessibleName('Filters');
    await expect(toggle).toHaveAttribute('aria-controls', group.id);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(group).not.toBeVisible();
  },
};

export const OpenAndCloseOnPhone = {
  globals: phone,
  play: async ({ canvas, userEvent, canvasElement }) => {
    const { toggle, group } = parts(canvasElement);
    await expectPhone(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(group).toBeVisible();
    await expect(group).toHaveAccessibleName('Filter athletes');
    // Stacked, each field the full width of the group.
    const name = canvas.getByRole('searchbox', { name: 'Name' }).getBoundingClientRect();
    const discipline = canvas.getByRole('combobox', { name: 'Discipline' }).getBoundingClientRect();
    await expect(discipline.top).toBeGreaterThan(name.bottom);
    await expect(Math.round(name.width)).toBe(Math.round(group.getBoundingClientRect().width));
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(group).not.toBeVisible();
    // Leave it open for the person looking at the story.
    await userEvent.click(toggle);
    await expect(group).toBeVisible();
  },
};

export const OpenFromStartOnPhone = {
  args: { defaultOpen: true },
  globals: phone,
  play: async ({ canvasElement }) => {
    const { toggle, group } = parts(canvasElement);
    await expectPhone(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(group).toBeVisible();
    await noSidewaysScroll();
  },
};

// Reset calls onReset, the project clears its values and the count goes away.
export const ResetOnPhone = {
  args: { initialValues: { name: 'Athlete', discipline: 'Freestyle Highline', country: 'BRA' } },
  globals: phone,
  play: async ({ args, canvas, userEvent, canvasElement }) => {
    const { toggle } = parts(canvasElement);
    await expectPhone(toggle);
    await expect(toggle).toHaveAccessibleName('Filters (3)');
    await userEvent.click(toggle);
    await expect(canvas.getByRole('combobox', { name: 'Country' })).toHaveValue('Brazil');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(args.onReset).toHaveBeenCalledOnce();
    await expect(canvas.getByRole('searchbox', { name: 'Name' })).toHaveValue('');
    await expect(canvas.getByRole('combobox', { name: 'Discipline' })).toHaveValue('');
    await expect(canvas.getByRole('combobox', { name: 'Country' })).toHaveValue('');
    await expect(toggle).toHaveAccessibleName('Filters');
    await expect(canvas.getByRole('status')).toHaveTextContent('Showing 4 of 4 athletes');
    // Reset leaves the fields open.
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  },
};

// Text typed into the Autocomplete without picking an option is not a value, but Reset clears it too.
export const ResetClearsUnpickedText = {
  args: { defaultOpen: true },
  play: async ({ canvas, userEvent }) => {
    const country = canvas.getByRole('combobox', { name: 'Country' });
    await userEvent.type(country, 'Bra');
    await expect(country).toHaveValue('Bra');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(canvas.getByRole('combobox', { name: 'Country' })).toHaveValue('');
    await expect(canvas.getByRole('status')).toHaveTextContent('Showing 4 of 4 athletes');
  },
};

// Without onReset there is no Reset button.
export const WithoutReset = {
  args: { onReset: undefined, defaultOpen: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('searchbox', { name: 'Name' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Reset', hidden: true })).toBeNull();
  },
};

// The project shows an Empty state with a "Clear filters" action when nothing matches.
export const NoResults = {
  args: { defaultOpen: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Name' }), 'xyz');
    await expect(canvas.getByRole('status')).toHaveTextContent('Showing 0 of 4 athletes');
    await expect(canvas.getByRole('heading', { name: 'No athletes match' })).toBeVisible();
  },
};

const longArgs = {
  defaultOpen: true,
  toggleLabel: 'Show and hide the filters for the list of registered athletes',
  resetLabel: 'Reset every filter and show all registered athletes again',
  fieldLabels: {
    name: 'Given name, family name or nickname of the registered athlete',
    discipline: 'Discipline in which the athlete competed during the current season',
    country: 'Country or national association that the athlete represents',
  },
  initialValues: { discipline: 'Freestyle Highline' },
};

// Long translated texts wrap inside 360px.
export const LongLabelsOnPhone = {
  args: longArgs,
  globals: phone,
  play: async ({ canvas, canvasElement }) => {
    const { toggle, group } = parts(canvasElement);
    await expectPhone(toggle);
    await expect(group).toBeVisible();
    await expect(toggle).toHaveTextContent(`${longArgs.toggleLabel} (1)`);
    await noSidewaysScroll();
    const reset = canvas.getByRole('button', { name: longArgs.resetLabel });
    await expect(reset.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
  },
};

// In the row, long labels wrap within their field and the controls stay aligned at the bottom.
export const LongLabelsWide = {
  args: longArgs,
  globals: desktop,
  play: async ({ canvas, canvasElement }) => {
    const { toggle } = parts(canvasElement);
    await expect(toggle).not.toBeVisible();
    await noSidewaysScroll();
    const bottoms = [
      canvas.getByRole('searchbox'),
      canvas.getByRole('combobox', { name: longArgs.fieldLabels.discipline }),
      canvas.getByRole('combobox', { name: longArgs.fieldLabels.country }),
    ].map((control) => Math.round(control.getBoundingClientRect().bottom));
    await expect(new Set(bottoms).size).toBe(1);
  },
};

// A very long Reset label wraps inside the button (at most the width of a field). The fields keep their size and the selected option is not cut off.
export const VeryLongResetLabel = {
  args: {
    defaultOpen: true,
    resetLabel: 'Reset all filters and show every athlete again',
    initialValues: { discipline: 'Freestyle Highline' },
  },
  globals: desktop,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const { group } = parts(canvasElement);
    await noSidewaysScroll();
    // Without the cap on the button, this label leaves the fields at about 10rem (160px) and cuts off "Freestyle Highline".
    const minWidth = 14 * 16;
    const fields = [...group.querySelectorAll(':scope > .isa-field')];
    await expect(fields).toHaveLength(3);
    for (const field of fields) {
      await expect(Math.round(field.getBoundingClientRect().width)).toBeGreaterThanOrEqual(minWidth);
    }
    const reset = canvas.getByRole('button', { name: /^Reset all filters/ });
    const box = reset.getBoundingClientRect();
    await expect(box.width).toBeLessThanOrEqual(16 * 16);
    await expect(box.height).toBeGreaterThanOrEqual(44);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(reset).toHaveFocus();
  },
};

export const DarkMode = {
  args: { defaultOpen: true, initialValues: { discipline: 'Speed Highline' } },
  globals: { mode: 'dark' },
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe('dark');
    await expect(canvas.getByRole('searchbox', { name: 'Name' })).toBeVisible();
  },
};
