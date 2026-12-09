import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Button, Tabs } from '../react/index.js';

// Placeholder content, not real data.
const panel = (text) => <p>{text}</p>;
const sections = [
  { id: 'rankings', label: 'Rankings', content: panel('Rankings content.') },
  { id: 'events', label: 'Events', content: panel('Events content.') },
  { id: 'athletes', label: 'Athletes', content: panel('Athletes content.') },
];
const categories = [
  { id: 'women', label: 'Women', content: panel('Women events.') },
  { id: 'men', label: 'Men', content: panel('Men events.') },
  { id: 'all', label: 'All', content: panel('All events.') },
];
// One disabled tab in the middle and one at the end.
const withDisabled = [
  sections[0],
  { id: 'records', label: 'Records', disabled: true, content: panel('Records content.') },
  sections[1],
  sections[2],
  { id: 'judges', label: 'Judges', disabled: true, content: panel('Judges content.') },
];
const many = ['Rankings', 'Events', 'Athletes', 'Judges', 'Records', 'Contests', 'Clubs', 'Results']
  .map((label) => ({ id: label.toLowerCase(), label, content: panel(`${label} content.`) }));
const long = [
  { id: 'freestyle', label: 'International Freestyle Highline World Championship Example', content: panel('Freestyle content.') },
  { id: 'speed', label: 'Speed Highline and Speed Short Line Rankings', content: panel('Speed content.') },
];

export default {
  title: 'Components/Tabs',
  component: Tabs,
  args: { 'aria-label': 'Sport Hub sections', tabs: sections, onChange: fn() },
};

// The selected tab is the only one in the Tab order, and only its panel is visible.
async function expectSelected(canvas, name) {
  const selected = canvas.getByRole('tab', { name });
  await expect(selected).toHaveAttribute('aria-selected', 'true');
  await expect(selected).toHaveAttribute('tabindex', '0');
  for (const tab of canvas.getAllByRole('tab').filter((t) => t !== selected)) {
    await expect(tab).toHaveAttribute('aria-selected', 'false');
    await expect(tab).toHaveAttribute('tabindex', '-1');
  }
  const panels = canvas.queryAllByRole('tabpanel');
  if (!panels.length) return;
  await expect(panels).toHaveLength(1);
  await expect(panels[0]).toHaveAccessibleName(name);
}

// Presses each key and checks that selection and focus moved to the named tab.
async function pressAndExpect(canvas, userEvent, steps) {
  for (const [key, name] of steps) {
    await userEvent.keyboard(`{${key}}`);
    await expectSelected(canvas, name);
    await expect(canvas.getByRole('tab', { name })).toHaveFocus();
  }
}

const insideList = async (canvas, name) => {
  const list = canvas.getByRole('tablist').getBoundingClientRect();
  const tab = canvas.getByRole('tab', { name }).getBoundingClientRect();
  // Half a pixel of tolerance for sub-pixel scroll positions.
  await expect(tab.left).toBeGreaterThanOrEqual(list.left - 0.5);
  await expect(tab.right).toBeLessThanOrEqual(list.right + 0.5);
};

const pageDoesNotScrollSideways = () =>
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);

// 360px minus the 1.5rem padding that the preview puts on each side.
const phone = [(Story) => <div style={{ maxWidth: 312 }}><Story /></div>];

export const Default = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tablist')).toHaveAccessibleName('Sport Hub sections');
    await expectSelected(canvas, 'Rankings');
  },
};

export const ClickSelects = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Events' }));
    await expectSelected(canvas, 'Events');
    await expect(canvas.getByText('Events content.')).toBeVisible();
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(args.onChange).toHaveBeenLastCalledWith('events');
    // A click on the tab that is already selected is not a change.
    await userEvent.click(canvas.getByRole('tab', { name: 'Events' }));
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

export const SelectedTab = {
  args: { defaultValue: 'athletes' },
  play: async ({ args, canvas }) => {
    await expectSelected(canvas, 'Athletes');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const KeyboardNavigation = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('tab', { name: 'Rankings' })).toHaveFocus();
    await pressAndExpect(canvas, userEvent, [
      ['ArrowRight', 'Events'],
      ['ArrowRight', 'Athletes'],
      ['ArrowRight', 'Rankings'], // wraps to the first
      ['ArrowLeft', 'Athletes'], // wraps to the last
      ['ArrowLeft', 'Events'],
      ['Home', 'Rankings'],
      ['End', 'Athletes'],
    ]);
    await expect(args.onChange).toHaveBeenCalledTimes(7);
    await expect(args.onChange).toHaveBeenLastCalledWith('athletes');
    // Tab leaves the list for the visible panel.
    await userEvent.tab();
    await expect(canvas.getByRole('tabpanel')).toHaveFocus();
  },
};

export const DisabledTab = {
  args: { tabs: withDisabled },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('tab', { name: 'Records' })).toBeDisabled();
    await expect(canvas.getByRole('tab', { name: 'Judges' })).toBeDisabled();
    await expectSelected(canvas, 'Rankings');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

// Arrows, Home and End skip disabled tabs.
export const KeyboardSkipsDisabled = {
  args: { tabs: withDisabled },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await pressAndExpect(canvas, userEvent, [
      ['ArrowRight', 'Events'],
      ['ArrowLeft', 'Rankings'],
      ['ArrowLeft', 'Athletes'],
      ['ArrowRight', 'Rankings'],
      ['End', 'Athletes'],
      ['Home', 'Rankings'],
    ]);
  },
};

// A disabled first tab is not selected by default.
export const FirstTabDisabled = {
  args: { tabs: [{ ...sections[0], disabled: true }, ...sections.slice(1)] },
  play: async ({ canvas, userEvent }) => {
    await expectSelected(canvas, 'Events');
    await userEvent.tab();
    await pressAndExpect(canvas, userEvent, [['Home', 'Events'], ['ArrowLeft', 'Athletes'], ['ArrowRight', 'Events']]);
  },
};

export const Pill = {
  args: { 'aria-label': 'Category', variant: 'pill', tabs: categories },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('tablist')).toHaveClass('isa-tabs--pill');
    await userEvent.click(canvas.getByRole('tab', { name: 'Men' }));
    await expectSelected(canvas, 'Men');
    await pressAndExpect(canvas, userEvent, [['ArrowRight', 'All'], ['ArrowRight', 'Women']]);
  },
};

export const PillWithDisabledTab = {
  args: { 'aria-label': 'Category', variant: 'pill', tabs: [categories[0], { ...categories[1], disabled: true }, categories[2]] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tab', { name: 'Men' })).toBeDisabled();
  },
};

export const Large = {
  args: { size: 'large' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tablist')).toHaveClass('isa-tabs--large');
  },
};

// Without content only the tab row is rendered; the project shows the content.
export const WithoutPanels = {
  args: { tabs: sections.map(({ id, label }) => ({ id, label })) },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.queryByRole('tabpanel')).toBeNull();
    for (const tab of canvas.getAllByRole('tab')) await expect(tab).not.toHaveAttribute('aria-controls');
    await userEvent.click(canvas.getByRole('tab', { name: 'Events' }));
    await expectSelected(canvas, 'Events');
    await expect(args.onChange).toHaveBeenLastCalledWith('events');
  },
};

// The project holds the value: the tabs and the button outside change the same state.
function ControlledTabs({ onChange, ...args }) {
  const [value, setValue] = useState('women');
  return (
    <>
      <Tabs {...args} value={value} onChange={(id) => { setValue(id); onChange(id); }} />
      <p role="status">Selected: {value}</p>
      <Button variant="secondary" onClick={() => setValue('all')}>Show all</Button>
    </>
  );
}
export const Controlled = {
  args: { 'aria-label': 'Category', variant: 'pill', tabs: categories.map(({ id, label }) => ({ id, label })) },
  render: (args) => <ControlledTabs {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Men' }));
    await expectSelected(canvas, 'Men');
    await expect(canvas.getByRole('status')).toHaveTextContent('Selected: men');
    await pressAndExpect(canvas, userEvent, [['ArrowLeft', 'Women']]);
    await expect(args.onChange).toHaveBeenLastCalledWith('women');
    await userEvent.click(canvas.getByRole('button', { name: 'Show all' }));
    await expectSelected(canvas, 'All');
    // A change from outside does not call onChange.
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

// The row scrolls sideways. A tab that is fully or partly out of view scrolls into view when the keyboard selects it.
export const ManyTabsOnPhone = {
  args: { tabs: many },
  decorators: phone,
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole('tablist');
    await expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    await pageDoesNotScrollSideways();
    await userEvent.tab();
    await pressAndExpect(canvas, userEvent, [['End', 'Results']]);
    await expect(list.scrollLeft).toBeGreaterThan(0);
    await insideList(canvas, 'Results');
    await pressAndExpect(canvas, userEvent, [['Home', 'Rankings']]);
    await insideList(canvas, 'Rankings');
    await pressAndExpect(canvas, userEvent, [['ArrowLeft', 'Results']]);
    await insideList(canvas, 'Results');
    await pressAndExpect(canvas, userEvent, [['ArrowRight', 'Rankings']]);
    await insideList(canvas, 'Rankings');
    // One step at a time: each tab, also a partly visible one, ends up fully inside the row.
    for (const { label } of many.slice(1)) {
      await pressAndExpect(canvas, userEvent, [['ArrowRight', label]]);
      await insideList(canvas, label);
    }
  },
};

// A selected tab that is off screen at load is scrolled into view without moving focus.
export const SelectedTabOffScreen = {
  args: { tabs: many, defaultValue: 'results' },
  decorators: phone,
  play: async ({ canvas }) => {
    await expectSelected(canvas, 'Results');
    await insideList(canvas, 'Results');
    await expect(canvas.getByRole('tab', { name: 'Results' })).not.toHaveFocus();
  },
};

// A defaultValue that points at a disabled tab falls back to the first enabled one, reachable by keyboard.
export const DefaultValueDisabled = {
  args: { tabs: withDisabled, defaultValue: 'records' },
  play: async ({ args, canvas, userEvent }) => {
    await expectSelected(canvas, 'Rankings');
    await userEvent.tab();
    await expect(canvas.getByRole('tab', { name: 'Rankings' })).toHaveFocus();
    await pressAndExpect(canvas, userEvent, [['ArrowRight', 'Events']]);
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

// Keys with Alt, Ctrl or Meta belong to the browser (Alt+Left is Back): the tabs leave them alone.
export const ModifierKeysIgnored = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    for (const key of ['Alt', 'Control', 'Meta']) {
      await userEvent.keyboard(`{${key}>}{ArrowRight}{/${key}}`);
      await userEvent.keyboard(`{${key}>}{End}{/${key}}`);
    }
    await expectSelected(canvas, 'Rankings');
    await expect(canvas.getByRole('tab', { name: 'Rankings' })).toHaveFocus();
    await expect(args.onChange).not.toHaveBeenCalled();
    await pressAndExpect(canvas, userEvent, [['ArrowRight', 'Events']]);
  },
};

// A key handler of the project runs first and still sees every key.
export const ProjectKeyDown = {
  args: { onKeyDown: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await pressAndExpect(canvas, userEvent, [['ArrowRight', 'Events']]);
    await expect(args.onKeyDown).toHaveBeenCalledTimes(1);
  },
};

// If the project's handler calls preventDefault, the tabs do not act on that key.
export const ProjectKeyDownPrevented = {
  args: { onKeyDown: fn((event) => event.preventDefault()) },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(args.onKeyDown).toHaveBeenCalledTimes(1);
    await expectSelected(canvas, 'Rankings');
    await expect(canvas.getByRole('tab', { name: 'Rankings' })).toHaveFocus();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

// The parent ignores onChange and never updates value: arrows still walk along the tabs from the focused one.
export const ControlledNotUpdated = {
  args: { value: 'rankings' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Events' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Athletes' })).toHaveFocus();
    await expect(args.onChange).toHaveBeenNthCalledWith(1, 'events');
    await expect(args.onChange).toHaveBeenNthCalledWith(2, 'athletes');
    await expectSelected(canvas, 'Rankings');
  },
};

// Labels do not wrap: a long one makes the row scroll, not the page.
export const LongLabels = {
  args: { tabs: long },
  decorators: phone,
  play: async ({ canvas }) => {
    const list = canvas.getByRole('tablist');
    await expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    await pageDoesNotScrollSideways();
  },
};

const resolved = (canvasElement, property, token) => {
  const probe = document.createElement('div');
  probe.style[property] = `var(${token})`;
  canvasElement.append(probe);
  const value = getComputedStyle(probe)[property];
  probe.remove();
  return value;
};

export const DarkMode = {
  args: { tabs: withDisabled },
  globals: { mode: 'dark' },
  play: async ({ canvas, canvasElement }) => {
    await expect(document.documentElement.dataset.theme).toBe('dark');
    const selected = canvas.getByRole('tab', { name: 'Rankings' });
    await expect(getComputedStyle(selected).color).toBe(resolved(canvasElement, 'color', '--isa-color-selected-fg'));
  },
};

export const PillDarkMode = {
  args: { 'aria-label': 'Category', variant: 'pill', tabs: [categories[0], categories[1], { ...categories[2], disabled: true }] },
  globals: { mode: 'dark' },
  play: async ({ canvas, canvasElement }) => {
    await expect(document.documentElement.dataset.theme).toBe('dark');
    const selected = canvas.getByRole('tab', { name: 'Women' });
    await expect(getComputedStyle(selected).backgroundColor).toBe(resolved(canvasElement, 'backgroundColor', '--isa-color-selected-bg'));
  },
};
