import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Autocomplete } from '../react/index.js';

const countries = [
  { value: 'AUT', label: 'Austria' },
  { value: 'BRA', label: 'Brazil' },
  { value: 'SUI', label: 'Switzerland' },
  { value: 'USA', label: 'United States' },
];

// The component is controlled: keep the value, and show what the project would save.
function Controlled({ initialValue = '', ...args }) {
  const [value, setValue] = useState(initialValue);
  return (
    <>
      <Autocomplete {...args} value={value} onChange={setValue} />
      <p>Saved value: <output data-testid="value">{value}</output></p>
    </>
  );
}

export default {
  title: 'Components/Autocomplete',
  component: Autocomplete,
  args: { label: 'Country', name: 'country', options: countries },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div style={{ maxWidth: 420, minHeight: 320 }}><Story /></div>],
};

const parts = (canvasElement) => {
  const canvas = within(canvasElement);
  return { canvas, input: canvas.getByRole('combobox'), saved: canvas.getByTestId('value') };
};
// Long enough for effects that run after the keystroke, so a field that empties late is caught.
const settle = () => new Promise((resolve) => setTimeout(resolve, 300));
const open = async ({ canvasElement }) => { await userEvent.click(parts(canvasElement).input); };

export const Closed = {
  // Tabbing to the field must not open the list.
  play: async ({ canvasElement }) => {
    const { input } = parts(canvasElement);
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};

export const OpenWithResults = { play: open };

export const NoResults = {
  play: async ({ canvasElement }) => {
    const { canvas, input } = parts(canvasElement);
    await userEvent.type(input, 'xyz');
    await expect(canvas.getByText('No matches')).toBeVisible();
  },
};

export const Error = { args: { error: 'Pick a country from the list.' } };
export const Disabled = { args: { disabled: true, initialValue: 'SUI' } };

export const LongOptionText = {
  args: {
    label: 'Event',
    options: [{ value: '1', label: 'Swiss Highline Open and European Freestyle Championship in Lauterbrunnen' }],
  },
  play: async ({ canvasElement }) => { await userEvent.type(parts(canvasElement).input, 'freestyle'); },
};

export const EditAfterPick = {
  play: async ({ canvasElement }) => {
    const { canvas, input, saved } = parts(canvasElement);
    await userEvent.click(input);
    await userEvent.click(canvas.getByRole('option', { name: 'Brazil' }));
    await expect(saved).toHaveTextContent('BRA');
    await userEvent.type(input, '{Backspace}');
    await settle();
    await expect(input).toHaveValue('Brazi');
    await expect(saved).toHaveTextContent('');
  },
};

export const CustomValue = {
  args: { allowCustomValue: true, label: 'Discipline or country' },
  play: async ({ canvasElement }) => {
    const { input, saved } = parts(canvasElement);
    await userEvent.type(input, 'New York');
    await userEvent.tab();
    await settle();
    await expect(input).toHaveValue('New York');
    await expect(saved).toHaveTextContent('New York');
    // An option's name typed out counts as that option.
    await userEvent.clear(input);
    await userEvent.type(input, 'brazil');
    await settle();
    await expect(saved).toHaveTextContent('BRA');
  },
};

export const DarkMode = { globals: { theme: 'dark' }, play: open };
