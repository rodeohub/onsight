import { SelectField } from '../react/index.js';
import { expect, userEvent } from 'storybook/test';

const countries = (
  <>
    <option value="">Choose a country</option>
    <option value="ch">Switzerland</option>
    <option value="de">Germany</option>
    <option value="br">Brazil</option>
  </>
);

export default {
  title: 'Components/SelectField',
  component: SelectField,
  args: { label: 'Country', name: 'country', children: countries },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
};

const narrow = [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>];

export const Default = {};
export const WithHelp = { args: { help: 'The country you compete for.' } };
export const Optional = { args: { optional: true } };
export const Error = { args: { error: 'Choose a country from the list.', defaultValue: '' } };
export const Disabled = { args: { disabled: true, defaultValue: 'ch' } };
export const Required = { args: { required: true } };
export const Inline = {
  args: {
    label: 'Rows per page',
    name: 'rows',
    inline: true,
    children: (
      <>
        <option value="10">10</option>
        <option value="25">25</option>
        <option value="50">50</option>
      </>
    ),
  },
};
export const WithTooltip = {
  args: {
    label: 'Contest size',
    name: 'size',
    tooltip: 'The size sets how many ranking points an event gives.',
    children: (
      <>
        <option value="small">Small</option>
        <option value="medium">Medium</option>
        <option value="large">Large</option>
      </>
    ),
  },
};
export const TooltipFocusRingVisible = {
  args: { ...WithTooltip.args },
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    const button = canvasElement.ownerDocument.activeElement;
    const box = button.getBoundingClientRect();
    const ring = parseFloat(getComputedStyle(button).outlineOffset) + parseFloat(getComputedStyle(button).outlineWidth);
    // The select sits below the button and must not paint over the bottom of its focus ring.
    const hit = canvasElement.ownerDocument.elementFromPoint(box.left + box.width / 2, box.bottom + ring - 0.5);
    await expect(button.contains(hit)).toBe(true);
  },
};
export const LongLabel = {
  args: { label: 'Country of the national federation that registered you for this championship' },
  decorators: narrow,
};
export const LongOptionText = {
  args: {
    label: 'Event',
    name: 'event',
    defaultValue: 'long',
    children: (
      <>
        <option value="long">International Highline Freestyle World Championship, women and men, final round</option>
        <option value="speed">Speed Highline</option>
      </>
    ),
  },
  decorators: narrow,
};
export const DarkMode = {
  args: { help: 'The country you compete for.', error: 'Choose a country from the list.', defaultValue: '' },
  globals: { mode: 'dark' },
};
