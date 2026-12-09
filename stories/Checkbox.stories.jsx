import { useEffect, useRef } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Checkbox } from '../react/index.js';

const text = 'I have read the ISA Code of Conduct.';

export default {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: { label: text, name: 'conduct' },
  // With an error the component renders two siblings, so keep them in one div.
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
};

// There is no indeterminate prop: it can only be set on the input itself, through the ref.
function MixedCheckbox(args) {
  const ref = useRef(null);
  useEffect(() => { ref.current.indeterminate = true; }, []);
  return <Checkbox {...args} ref={ref} />;
}

// The whole label row is the touch target.
const expectTouchTarget = async (canvasElement) => {
  const row = canvasElement.querySelector('.isa-check');
  await expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
};

export const Default = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('checkbox', { name: text })).not.toBeChecked();
    await expectTouchTarget(canvasElement);
  },
};
export const Checked = { args: { defaultChecked: true } };
export const Indeterminate = {
  args: { label: 'All disciplines', name: 'all-disciplines' },
  render: (args) => <MixedCheckbox {...args} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('checkbox')).toBePartiallyChecked();
  },
};
export const Error = {
  args: { error: 'Tick this box to register.' },
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: text });
    await expect(box).toHaveAttribute('aria-invalid', 'true');
    await expect(box).toHaveAccessibleDescription('Tick this box to register.');
  },
};
export const Disabled = { args: { disabled: true } };
export const DisabledChecked = { args: { disabled: true, defaultChecked: true } };
export const LongLabel = {
  args: { label: 'I have read the ISA Code of Conduct and the competition rules, and I agree that photos and videos of me taken at the event may be published.' },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
  play: async ({ canvasElement }) => {
    await expectTouchTarget(canvasElement);
  },
};
export const PointerUse = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole('checkbox', { name: text });
    // Clicking the label text toggles the box.
    await userEvent.click(canvas.getByText(text));
    await expect(box).toBeChecked();
    await userEvent.click(canvas.getByText(text));
    await expect(box).not.toBeChecked();
  },
};
export const KeyboardUse = {
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: text });
    await userEvent.tab();
    await expect(box).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(box).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(box).not.toBeChecked();
  },
};
export const DarkMode = {
  globals: { mode: 'dark' },
  render: (args) => (
    <>
      <Checkbox {...args} label="Unchecked" name="unchecked" />
      <Checkbox {...args} label="Checked" name="checked" defaultChecked />
      <MixedCheckbox {...args} label="Indeterminate" name="mixed" />
      <Checkbox {...args} label="Disabled" name="disabled" disabled />
      <Checkbox {...args} label="Disabled and checked" name="disabled-checked" disabled defaultChecked />
      <Checkbox {...args} name="error" error="Tick this box to register." />
    </>
  ),
};
