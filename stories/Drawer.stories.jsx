import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button, Checkbox, Drawer, Fieldset } from '../react/index.js';

// The component is controlled: a button opens it, onClose closes it.
// The link behind the drawer is there to show that the page stays out of reach while it is open.
function Controlled(args) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Show filters</Button>
      <p><a href="#behind">A link on the page behind</a></p>
      <Drawer {...args} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

const filters = (
  <Fieldset legend="Disciplines">
    <Checkbox label="Freestyle Highline" defaultChecked />
    <Checkbox label="Speed Highline" />
  </Fieldset>
);

const manyFilters = (
  <Fieldset legend="Countries">
    {Array.from({ length: 30 }, (_, i) => <Checkbox key={i} label={`Country ${i + 1}`} />)}
  </Fieldset>
);

export default {
  title: 'Components/Drawer',
  component: Drawer,
  args: { title: 'Filters', children: filters },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div style={{ minHeight: 480 }}><Story /></div>],
  parameters: {
    viewport: { options: { phone: { name: 'Phone 360', styles: { width: '360px', height: '740px' } } } },
  },
};

const parts = (canvasElement) => {
  const canvas = within(canvasElement);
  return { canvas, dialog: canvasElement.querySelector('dialog') };
};

// Clicks the opener and waits until the native dialog is modal.
async function openDrawer(canvasElement) {
  const { canvas, dialog } = parts(canvasElement);
  const opener = canvas.getByRole('button', { name: 'Show filters' });
  await userEvent.click(opener);
  await waitFor(() => expect(dialog.matches(':modal')).toBe(true));
  return { dialog, opener, inside: within(dialog) };
}

const pageWidth = () => document.documentElement.clientWidth;

export const Closed = {
  play: async ({ canvasElement }) => {
    const { dialog } = parts(canvasElement);
    await expect(dialog).not.toHaveAttribute('open');
    await expect(dialog).not.toBeVisible();
    await expect(dialog).toBeEmptyDOMElement();
  },
};

export const Open = {
  play: async ({ canvasElement }) => {
    const { dialog, inside } = await openDrawer(canvasElement);
    await expect(dialog).toHaveAccessibleName('Filters');
    await expect(inside.getByRole('button', { name: 'Close' })).toHaveFocus();
    // The end side is the right side.
    await expect(Math.round(dialog.getBoundingClientRect().right)).toBe(pageWidth());
  },
};

// The close button and a click on the dimmed area close it and give focus back to the opener.
// Escape and the Tab key need real keyboard input, which a play function cannot send.
export const CloseAndReturnFocus = {
  play: async ({ canvasElement }) => {
    const closers = [
      (dialog) => userEvent.click(within(dialog).getByRole('button', { name: 'Close' })),
      // A click whose target is the <dialog> itself is a click on the dimmed area.
      (dialog) => userEvent.click(dialog),
    ];
    for (const close of closers) {
      const { dialog, opener } = await openDrawer(canvasElement);
      await close(dialog);
      await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
      await waitFor(() => expect(opener).toHaveFocus());
    }
  },
};

// A click inside the panel must not close it.
export const ClickInsideKeepsOpen = {
  play: async ({ canvasElement }) => {
    const { dialog, inside } = await openDrawer(canvasElement);
    await userEvent.click(inside.getByRole('heading', { level: 2 }));
    const speed = inside.getByRole('checkbox', { name: 'Speed Highline' });
    await userEvent.click(speed);
    await expect(speed).toBeChecked();
    await expect(dialog.matches(':modal')).toBe(true);
  },
};

export const SideStart = {
  args: { side: 'start' },
  play: async ({ canvasElement }) => {
    const { dialog } = await openDrawer(canvasElement);
    await expect(Math.round(dialog.getBoundingClientRect().left)).toBe(0);
  },
};

// The body scrolls; the header with the close button stays in place.
export const LongContent = {
  args: { children: manyFilters },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    const { dialog, inside } = await openDrawer(canvasElement);
    const body = dialog.querySelector('.isa-drawer__body');
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    body.scrollTop = body.scrollHeight;
    const close = inside.getByRole('button', { name: 'Close' }).getBoundingClientRect();
    await expect(close.top).toBeGreaterThanOrEqual(0);
    await expect(close.bottom).toBeLessThanOrEqual(body.getBoundingClientRect().top);
    await expect(dialog.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight);
    body.scrollTop = 0;
  },
};

// On a phone the drawer leaves at least 48px of the page visible next to it.
export const PhoneWidth = {
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    const { dialog } = await openDrawer(canvasElement);
    const { width } = dialog.getBoundingClientRect();
    await expect(width).toBeLessThanOrEqual(320);
    await expect(width).toBeLessThanOrEqual(window.innerWidth - 48);
  },
};

export const LongTitle = {
  args: { title: 'Filters for the International Freestyle Highline and Speed Highline Championship Example' },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    const { dialog, inside } = await openDrawer(canvasElement);
    // The title wraps and the close button stays inside the panel.
    const close = inside.getByRole('button', { name: 'Close' }).getBoundingClientRect();
    await expect(close.right).toBeLessThanOrEqual(dialog.getBoundingClientRect().right);
    await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth);
  },
};

export const DarkMode = {
  globals: { mode: 'dark' },
  play: async ({ canvasElement }) => {
    const { dialog } = await openDrawer(canvasElement);
    // drawer.css paints the panel with surface.raised.
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--isa-color-surface-raised)';
    canvasElement.append(probe);
    await expect(getComputedStyle(dialog).backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
    probe.remove();
  },
};

// The computed value of a color, to compare focus ring colors.
const colorIn = (element, value) => {
  const probe = document.createElement('span');
  probe.style.color = value;
  element.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
};

// A drawer placed inside a brand surface keeps the normal focus ring on its own light panel.
// Only the attribute is set, without the brand background, which is enough to change the ring.
export const InsideBrandSurface = {
  decorators: [(Story) => <div data-isa-surface="brand"><Story /></div>],
  play: async ({ canvasElement }) => {
    const { dialog } = await openDrawer(canvasElement);
    const body = dialog.querySelector('.isa-drawer__body');
    const ring = () => colorIn(body, 'var(--isa-focus-color, var(--isa-color-border-focus))');
    const normal = colorIn(body, 'var(--isa-color-border-focus)');
    const inverse = colorIn(body, 'var(--isa-color-border-focus-inverse)');
    await expect(normal).not.toBe(inverse);
    await expect(ring()).toBe(normal);
    // A drawer that sets its own surface still gets the inverse ring.
    dialog.setAttribute('data-isa-surface', 'inverse');
    await expect(ring()).toBe(inverse);
    dialog.removeAttribute('data-isa-surface');
  },
};

// ISA-108: a word or URL without spaces wraps. The title does not push the close button out of the panel.
const longWord = 'SlacklineweltmeisterschaftsranglistenverwaltungssystemSlacklineweltmeisterschaftsrangliste12345';
const longWordPlay = async ({ canvasElement }) => {
  const { dialog, inside } = await openDrawer(canvasElement);
  const panel = dialog.getBoundingClientRect();
  const close = inside.getByRole('button', { name: 'Close' });
  const box = close.getBoundingClientRect();
  await expect(box.right).toBeLessThanOrEqual(panel.right);
  await expect(box.left).toBeGreaterThanOrEqual(panel.left);
  await expect(box.width).toBeGreaterThanOrEqual(44);
  await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth);
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  await userEvent.click(close);
  await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
};
export const LongWord = {
  args: { title: longWord, children: <p>{longWord}</p> },
  globals: { viewport: { value: 'phone' } },
  play: longWordPlay,
};
export const LongWordDarkMode = {
  args: { title: longWord, children: <p>{longWord}</p> },
  globals: { viewport: { value: 'phone' }, mode: 'dark' },
  play: longWordPlay,
};
