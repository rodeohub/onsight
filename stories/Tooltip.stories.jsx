import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button, Tooltip } from '../react/index.js';

// The component has no disabled state. Its trigger must be focusable (docs/components/tooltip.md),
// and a disabled button is not, so keyboard users could not open the hint.
// Hover is done by CSS and synthetic events do not set :hover, so these stories use keyboard focus.

const hint = 'The size sets how many ranking points an event gives.';

// Room around the trigger so the bubble is not cut off, above or below.
// parameters.justify moves the trigger, parameters.headroom makes more room for a tall bubble.
const room = (Story, { parameters }) => (
  <div style={{ display: 'flex', justifyContent: parameters.justify ?? 'center', paddingTop: parameters.headroom ?? '7rem', paddingBottom: '7rem' }}><Story /></div>
);

export default {
  title: 'Components/Tooltip',
  component: Tooltip,
  args: { content: hint, label: 'About contest size' },
  argTypes: {
    placement: { control: 'inline-radio', options: ['top', 'bottom'] },
    align: { control: 'inline-radio', options: ['center', 'start', 'end'] },
  },
  decorators: [room],
};

// The bubble is display:none until shown, so it is only findable with hidden: true.
const bubbleOf = (trigger) => within(trigger.parentElement).getByRole('tooltip', { hidden: true });

// The bubble fades in from opacity 0. Wait, so the checks (and axe) see the final colors.
const faded = (element) => Promise.all(element.getAnimations().map((animation) => animation.finished));

// Tab to the next trigger and check that its bubble shows.
const tabToTooltip = async (canvasElement, name) => {
  const trigger = within(canvasElement).getByRole('button', { name });
  await userEvent.tab();
  await expect(trigger).toHaveFocus();
  const bubble = bubbleOf(trigger);
  await faded(bubble);
  await expect(bubble).toBeVisible();
  return { trigger, bubble };
};

const show = async ({ canvasElement, args }) => { await tabToTooltip(canvasElement, args.label); };

export const Hidden = {
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: args.label });
    await expect(bubbleOf(trigger)).not.toBeVisible();
    // Screen readers get the hint even while it is hidden.
    await expect(trigger).toHaveAccessibleDescription(args.content);
  },
};

export const Above = {
  play: async ({ canvasElement, args }) => {
    const { trigger, bubble } = await tabToTooltip(canvasElement, args.label);
    await expect(bubble.getBoundingClientRect().bottom).toBeLessThanOrEqual(trigger.getBoundingClientRect().top);
  },
};

export const Below = {
  args: { placement: 'bottom' },
  play: async ({ canvasElement, args }) => {
    const { trigger, bubble } = await tabToTooltip(canvasElement, args.label);
    await expect(bubble.getBoundingClientRect().top).toBeGreaterThanOrEqual(trigger.getBoundingClientRect().bottom);
  },
};

// The bubble starts at the trigger's left edge. For triggers on the left side of the screen.
export const AlignStart = {
  args: { align: 'start' },
  parameters: { justify: 'flex-start' },
  play: async ({ canvasElement, args }) => {
    const { trigger, bubble } = await tabToTooltip(canvasElement, args.label);
    await expect(Math.abs(bubble.getBoundingClientRect().left - trigger.getBoundingClientRect().left)).toBeLessThan(1);
  },
};

// The bubble ends at the trigger's right edge. For triggers on the right side of the screen.
export const AlignEnd = {
  args: { align: 'end' },
  parameters: { justify: 'flex-end' },
  play: async ({ canvasElement, args }) => {
    const { trigger, bubble } = await tabToTooltip(canvasElement, args.label);
    await expect(Math.abs(bubble.getBoundingClientRect().right - trigger.getBoundingClientRect().right)).toBeLessThan(1);
  },
};

export const CustomTrigger = {
  args: { content: 'Downloads the ranking as a CSV file.', placement: 'bottom' },
  render: ({ label, ...args }) => <Tooltip {...args}><Button variant="neutral">Export</Button></Tooltip>,
  play: async ({ canvasElement, args }) => {
    const { trigger } = await tabToTooltip(canvasElement, 'Export');
    await expect(trigger).toHaveAccessibleDescription(args.content);
  },
};

// Longer than a tooltip should be: it wraps inside the maximum width.
export const LongText = {
  args: {
    content: 'The size sets how many ranking points an event gives. Larger events with more athletes and a longer qualification round give more points, and the organiser confirms the size before registration opens.',
  },
  parameters: { headroom: '12rem' },
  play: show,
};

// Triggers against both screen edges. The bubble is nudged sideways to stay on screen.
// The first one is aligned the wrong way on purpose (end, on the left edge).
export const NearScreenEdge = {
  render: (args) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
      <Tooltip {...args} align="end" label="About the left column" />
      <Tooltip {...args} label="About the middle column" />
      <Tooltip {...args} label="About the right column" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const page = document.documentElement;
    for (const name of ['About the left column', 'About the middle column', 'About the right column']) {
      const { bubble } = await tabToTooltip(canvasElement, name);
      await expect(bubble.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
      await expect(bubble.getBoundingClientRect().right).toBeLessThanOrEqual(page.clientWidth);
      await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
    }
  },
};

// Keyboard focus shows the bubble, the same as pointing at it, and leaving hides it.
export const ShownOnFocus = {
  play: async ({ canvasElement, args }) => {
    const { trigger, bubble } = await tabToTooltip(canvasElement, args.label);
    trigger.blur();
    await expect(bubble).not.toBeVisible();
    trigger.focus();
    await faded(bubble);
    await expect(bubble).toBeVisible();
  },
};

// Escape closes it while the trigger keeps focus. It comes back after focus leaves and returns.
// The story ends closed.
export const ClosedWithEscape = {
  play: async ({ canvasElement, args }) => {
    const { trigger, bubble } = await tabToTooltip(canvasElement, args.label);
    await userEvent.keyboard('{Escape}');
    await expect(bubble).not.toBeVisible();
    await expect(trigger).toHaveFocus();
    trigger.blur();
    trigger.focus();
    // React re-renders after the blur, then the bubble fades in again.
    await waitFor(() => expect(bubble).toBeVisible());
    await userEvent.keyboard('{Escape}');
    await expect(bubble).not.toBeVisible();
  },
};

export const DarkMode = { globals: { mode: 'dark' }, play: show };

// ISA-108: a word or URL without spaces wraps inside the bubble, which stays on screen.
export const LongWord = {
  args: { content: 'Reference: SlacklineweltmeisterschaftsranglistenverwaltungssystemSlacklineweltmeisterschaftsrangliste12345' },
  parameters: { headroom: '12rem' },
  play: async ({ canvasElement, args }) => {
    const { bubble } = await tabToTooltip(canvasElement, args.label);
    const page = document.documentElement;
    await expect(bubble.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
    await expect(bubble.getBoundingClientRect().right).toBeLessThanOrEqual(page.clientWidth);
    await expect(bubble.scrollWidth).toBeLessThanOrEqual(bubble.clientWidth);
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};
export const LongWordDarkMode = { ...LongWord, globals: { mode: 'dark' } };
