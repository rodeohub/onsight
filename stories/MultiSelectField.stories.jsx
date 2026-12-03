import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { MultiSelectField } from '../react/index.js';

const kinds = [
  { value: 'world', label: 'World records' },
  { value: 'continental', label: 'Continental records' },
  { value: 'national', label: 'National records' },
  { value: 'women', label: 'Women only' },
];

// Controlled: keep the picked values, and show what the project would use.
function Controlled({ initialValue = [], ...args }) {
  const [value, setValue] = useState(initialValue);
  return (
    <>
      <MultiSelectField {...args} value={value} onChange={setValue} />
      <p>Picked: <output data-testid="value">{value.join(',')}</output></p>
    </>
  );
}

export default {
  title: 'Components/MultiSelectField',
  component: MultiSelectField,
  args: { label: 'Show', options: kinds, placeholder: 'All records' },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div style={{ maxWidth: 420, minHeight: 300 }}><Story /></div>],
};

const parts = (canvasElement) => {
  const canvas = within(canvasElement);
  return { canvas, button: canvas.getByRole('button', { name: /^Show/ }), saved: canvas.getByTestId('value') };
};

export const Default = {};
export const OnePicked = { args: { initialValue: ['national'] } };
export const SeveralPicked = { args: { initialValue: ['world', 'women'] } };
export const WithHelp = { args: { help: 'Leave empty to see every record.' } };
export const Error = { args: { label: 'Categories', placeholder: 'None selected', options: kinds.slice(0, 2), error: 'Choose at least one category.' } };
export const Disabled = { args: { disabled: true } };
export const WithTooltip = { args: { tooltip: 'Records are checked by the ISA Sport Commission.' } };
export const LongLabels = {
  args: { initialValue: ['long'], options: [{ value: 'long', label: 'Records set at events with more than one hundred athletes' }, ...kinds] },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
};
export const DisabledOption = { args: { options: [...kinds.slice(0, 3), { ...kinds[3], disabled: true }] } };

export const KeyboardUse = {
  play: async ({ canvasElement }) => {
    const { canvas, button, saved } = parts(canvasElement);
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{Enter}');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('checkbox', { name: 'World records' })).toHaveFocus();
    await userEvent.keyboard(' ');
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(saved).toHaveTextContent('world,continental');
    await expect(button).toHaveTextContent('2 selected');
    await userEvent.keyboard('{Escape}');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveFocus();
  },
};
export const PointerUse = {
  play: async ({ canvasElement }) => {
    const { canvas, button, saved } = parts(canvasElement);
    await userEvent.click(button);
    // Clicking the text of an option checks it and keeps the panel open.
    await userEvent.click(canvas.getByText('National records'));
    await expect(saved).toHaveTextContent('national');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(button).toHaveTextContent('National records');
    await userEvent.click(canvas.getByTestId('value'));
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  },
};
export const DarkMode = { args: { initialValue: ['world'] }, globals: { theme: 'dark' }, play: async ({ canvasElement }) => { await userEvent.click(parts(canvasElement).button); } };
