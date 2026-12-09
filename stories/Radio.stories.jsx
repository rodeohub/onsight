import { expect, userEvent, within } from 'storybook/test';
import { Fieldset, Radio } from '../react/index.js';

const categories = [
  { value: 'women', label: 'Women' },
  { value: 'men', label: 'Men' },
  { value: 'open', label: 'Open' },
];

// Radios always sit in a Fieldset: the legend asks the question and a group error belongs there.
// Each story passes its own `name`, so groups never share a selection.
function Group({ legend = 'Category', name, options = categories, selected, error, disabled }) {
  return (
    <Fieldset legend={legend} error={error}>
      {options.map((o) => (
        <Radio key={o.value} name={name} value={o.value} label={o.label} defaultChecked={o.value === selected} disabled={disabled || o.disabled} />
      ))}
    </Fieldset>
  );
}

export default {
  title: 'Components/Radio',
  component: Radio,
  render: (args) => <Group {...args} />,
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
};

// Every label row is a touch target of at least 44px.
const expectTouchTargets = async (canvasElement) => {
  const rows = canvasElement.querySelectorAll('label.isa-check');
  await expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) await expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
};
const radio = (canvasElement, name) => within(canvasElement).getByRole('radio', { name });

export const GroupWithSelection = {
  args: { name: 'category-selected', selected: 'women' },
  play: async ({ canvasElement }) => {
    await expect(radio(canvasElement, 'Women')).toBeChecked();
    await expectTouchTargets(canvasElement);
  },
};
export const NothingSelected = {
  args: { name: 'category-empty' },
  play: async ({ canvasElement }) => {
    for (const el of within(canvasElement).getAllByRole('radio')) await expect(el).not.toBeChecked();
    await expectTouchTargets(canvasElement);
  },
};
export const Error = {
  args: { name: 'category-error', error: 'Choose a category.' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('group', { name: 'Category' })).toHaveAccessibleDescription('Choose a category.');
    await expectTouchTargets(canvasElement);
  },
};
export const DisabledOption = {
  args: { name: 'category-one-disabled', selected: 'women', options: [categories[0], { ...categories[1], disabled: true }, categories[2]] },
  play: async ({ canvasElement }) => {
    await expect(radio(canvasElement, 'Men')).toBeDisabled();
    await expect(radio(canvasElement, 'Open')).toBeEnabled();
    await expectTouchTargets(canvasElement);
  },
};
export const DisabledGroup = {
  args: { name: 'category-all-disabled', selected: 'men', disabled: true },
  play: async ({ canvasElement }) => {
    for (const el of within(canvasElement).getAllByRole('radio')) await expect(el).toBeDisabled();
    await expectTouchTargets(canvasElement);
  },
};
export const LongLabel = {
  args: {
    legend: 'Starter pack',
    name: 'starter-pack',
    selected: 'collect',
    options: [
      { value: 'collect', label: 'I will collect my starter pack in person at the registration desk on the first morning of the event' },
      { value: 'friend', label: 'Someone else from my club or team will collect it for me and bring proof of my registration' },
    ],
  },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
  play: async ({ canvasElement }) => expectTouchTargets(canvasElement),
};
export const KeyboardUse = {
  args: { name: 'category-keyboard', options: [categories[0], { ...categories[1], disabled: true }, categories[2]] },
  play: async ({ canvasElement }) => {
    const women = radio(canvasElement, 'Women');
    const open = radio(canvasElement, 'Open');
    // Tab enters the group on the first radio without choosing it.
    await userEvent.tab();
    await expect(women).toHaveFocus();
    await expect(women).not.toBeChecked();
    await userEvent.keyboard(' ');
    await expect(women).toBeChecked();
    // Arrow keys move and select, and skip the disabled option.
    await userEvent.keyboard('{ArrowDown}');
    await expect(open).toHaveFocus();
    await expect(open).toBeChecked();
    await expect(women).not.toBeChecked();
    await userEvent.keyboard('{ArrowUp}');
    await expect(women).toHaveFocus();
    await expect(women).toBeChecked();
  },
};
export const DarkMode = { args: { name: 'category-dark', selected: 'women' }, globals: { mode: 'dark' } };
