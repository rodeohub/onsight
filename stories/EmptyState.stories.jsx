import { expect, within } from 'storybook/test';
import { Button, Card, EmptyState } from '../react/index.js';

// EmptyState has no disabled state of its own; the buttons inside have theirs.

// A decorative icon. It must be a direct child of the empty state to get its size.
const searchIcon = (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

export default {
  title: 'Components/EmptyState',
  component: EmptyState,
  args: { title: 'No events yet', titleAs: 'h2', children: 'Events you organize will appear here once you have registered one.' },
  argTypes: { titleAs: { control: 'select', options: ['h2', 'h3', 'h4', 'h5', 'h6'] } },
  decorators: [(Story) => <div style={{ maxWidth: 720 }}><Story /></div>],
};

export const WithoutAction = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 2, name: 'No events yet' })).toBeVisible();
    await expect(canvas.queryByRole('button')).toBeNull();
    await expect(canvasElement.querySelector('.isa-empty__actions')).toBeNull();
  },
};

export const WithAction = {
  args: { actions: <Button href="#register">Register an event</Button> },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Register an event' });
    await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  },
};

// At most two actions, and only one of them primary.
const twoActions = (
  <>
    <Button>Register an event</Button>
    <Button variant="neutral">See past events</Button>
  </>
);
export const TwoActions = {
  args: { actions: twoActions },
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button');
    await expect(buttons).toHaveLength(2);
    for (const button of buttons) await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  },
};

export const WithIcon = {
  args: {
    icon: searchIcon,
    title: 'No athletes match your filters',
    children: 'Try removing a filter or checking the spelling.',
    actions: <Button variant="neutral">Clear filters</Button>,
  },
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector('.isa-empty > svg');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon.getBoundingClientRect().width).toBe(40);
  },
};

// No frame of its own, for use inside a card or a table area. The card title is h2, so this one is h3.
export const PlainInCard = {
  args: { plain: true, titleAs: 'h3' },
  render: (args) => (
    <Card title="Upcoming events" titleAs="h2">
      <EmptyState {...args} />
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 3, name: 'No events yet' })).toBeVisible();
    await expect(getComputedStyle(canvasElement.querySelector('.isa-empty')).borderTopStyle).toBe('none');
  },
};

// The default title level is h3: use it under an h2 section heading.
export const UnderSectionHeading = {
  args: { titleAs: undefined },
  render: (args) => (
    <section>
      <h2>My events</h2>
      <EmptyState {...args} />
    </section>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { level: 3, name: 'No events yet' })).toBeVisible();
  },
};

export const LongText = {
  args: {
    icon: searchIcon,
    title: 'No athletes match the filters for discipline, category, country and season that you picked',
    children: 'Try removing one or more filters, picking an earlier season or checking the spelling of the name. New results are added after each contest, so you can also come back later and search again.',
    actions: (
      <>
        <Button>Clear all filters and show every athlete</Button>
        <Button variant="neutral">Go to the ranking of the previous season</Button>
      </>
    ),
  },
  decorators: [(Story) => <div style={{ maxWidth: 312 }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const empty = canvasElement.querySelector('.isa-empty');
    await expect(empty.scrollWidth).toBeLessThanOrEqual(empty.clientWidth);
  },
};

export const DarkMode = {
  globals: { mode: 'dark' },
  args: { icon: searchIcon, actions: twoActions },
};

// ISA-108: a word or URL without spaces wraps inside the frame.
export const LongWord = {
  args: { icon: searchIcon, title: 'SlacklineweltmeisterschaftsranglistenverwaltungssystemSlacklineweltmeisterschaftsrangliste12345', children: 'https://example.com/results/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' },
  decorators: [(Story) => <div style={{ maxWidth: 312 }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const empty = canvasElement.querySelector('.isa-empty');
    await expect(empty.scrollWidth).toBeLessThanOrEqual(empty.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};
export const LongWordDarkMode = { ...LongWord, globals: { mode: 'dark' } };
