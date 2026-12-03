import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { MenuSelectField } from '../react/index.js';

// Simple placeholder icons, not ISA artwork.
const icon = (d) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17h18" /><path d={d} /></svg>;
const disciplines = [
  { value: 'freestyle', label: 'Freestyle Highline', icon: icon('M12 17V7') },
  { value: 'speed', label: 'Speed Highline', icon: icon('M5 12h8M7 8h8') },
  { value: 'trick', label: 'Trickline', icon: icon('M8 13l4-8 4 8') },
];

function Controlled({ initialValue = '', ...args }) {
  const [value, setValue] = useState(initialValue);
  return (
    <>
      <MenuSelectField {...args} value={value} onChange={setValue} />
      <p>Picked: <output data-testid="value">{value}</output></p>
    </>
  );
}

export default {
  title: 'Components/MenuSelectField',
  component: MenuSelectField,
  args: { label: 'Discipline', options: disciplines, placeholder: 'Choose a discipline' },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div style={{ maxWidth: 420, minHeight: 260 }}><Story /></div>],
};

const parts = (canvasElement) => {
  const canvas = within(canvasElement);
  return { canvas, button: canvas.getByRole('button', { name: /^Discipline/ }), saved: canvas.getByTestId('value') };
};

export const Default = {};
export const Picked = { args: { initialValue: 'speed' } };
export const WithoutIcons = { args: { label: 'Contest size', placeholder: 'Choose a size', options: [{ value: 's', label: 'Small' }, { value: 'm', label: 'Medium' }, { value: 'l', label: 'Large' }] } };
export const WithHelp = { args: { help: 'The main discipline of the contest.' } };
export const Error = { args: { error: 'Choose a discipline.' } };
export const Disabled = { args: { disabled: true, initialValue: 'trick' } };
export const LongLabel = {
  args: { initialValue: 'long', options: [...disciplines, { value: 'long', label: 'Freestyle Highline with a very long category name', icon: icon('M12 17V7') }] },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
};

export const KeyboardUse = {
  args: { initialValue: 'freestyle' },
  play: async ({ canvasElement }) => {
    const { canvas, button, saved } = parts(canvasElement);
    // The button is named by the label and the current choice.
    await expect(button).toHaveAccessibleName('Discipline Freestyle Highline');
    button.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Freestyle Highline' })).toHaveFocus();
    // Arrow keys move and pick, like native radios, without closing.
    await userEvent.keyboard('{ArrowDown}');
    await expect(saved).toHaveTextContent('speed');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveFocus();
    await expect(button).toHaveAccessibleName('Discipline Speed Highline');
  },
};
export const PointerUse = {
  play: async ({ canvasElement }) => {
    const { canvas, button, saved } = parts(canvasElement);
    await userEvent.click(button);
    await userEvent.click(canvas.getByText('Trickline'));
    await expect(saved).toHaveTextContent('trick');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  },
};
export const DarkMode = { args: { initialValue: 'speed' }, globals: { theme: 'dark' }, play: async ({ canvasElement }) => { await userEvent.click(parts(canvasElement).button); } };
