import { expect, fn, waitFor, within } from 'storybook/test';
import { Header, Nav } from '../react/index.js';

// Placeholder pages. The project decides which item is current.
const items = [
  { href: '#home', label: 'Home' },
  { href: '#rankings', label: 'Rankings', current: true },
  { href: '#competitions', label: 'Competitions' },
  { href: '#judging', label: 'Judging' },
  { href: '#records', label: 'Records' },
];
const longItems = [
  { href: '#rankings', label: 'World rankings for Freestyle Highline and Speed Highline athletes', current: true },
  { href: '#competitions', label: 'Competition calendar and registration for organizers' },
  { href: '#judging', label: 'Judging rules and certification of judges' },
  { href: '#records', label: 'Records' },
];

// The header bar and its phone menu switch at 768px, so those stories set the viewport.
const phone = { viewport: { value: 'phone' } };
const desktop = { viewport: { value: 'desktop' } };
const header = (args) => (
  <div style={{ margin: 'calc(var(--isa-space-6) * -1)', minHeight: 480 }}>
    <Header brand="Sport Hub" brandHref="#brand" items={args.items} linkAs={args.linkAs} />
  </div>
);

export default {
  title: 'Components/Navigation',
  component: Nav,
  args: { items, 'aria-label': 'Section' },
  parameters: {
    viewport: {
      options: {
        phone: { name: 'Phone 360', styles: { width: '360px', height: '740px' } },
        desktop: { name: 'Desktop 1024', styles: { width: '1024px', height: '768px' } },
      },
    },
  },
};

// Only the current item has aria-current, and it differs by more than color.
async function expectCurrent(canvas, name) {
  const current = canvas.getByRole('link', { name });
  await expect(current).toHaveAttribute('aria-current', 'page');
  await expect(getComputedStyle(current).textDecorationLine).toBe('underline');
  for (const link of canvas.getAllByRole('link')) {
    if (link !== current) await expect(link).not.toHaveAttribute('aria-current');
  }
}

const expectTouchTargets = async (links) => {
  for (const link of links) await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
};

export const Horizontal = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Section' })).toBeVisible();
    await expect(canvas.getAllByRole('link')).toHaveLength(5);
    await expectCurrent(canvas, 'Rankings');
    await expectTouchTargets(canvas.getAllByRole('link'));
  },
};

export const Vertical = {
  args: { vertical: true },
  play: async ({ canvas }) => {
    const tops = canvas.getAllByRole('link').map((link) => link.getBoundingClientRect().top);
    await expect(new Set(tops).size).toBe(5);
    await expectCurrent(canvas, 'Rankings');
    await expectTouchTargets(canvas.getAllByRole('link'));
  },
};

// Long labels wrap; the list never gets wider than the screen.
export const LongLabels = {
  args: { items: longItems },
  globals: phone,
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360);
    const nav = canvas.getByRole('navigation');
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
    await expect(canvasElement.ownerDocument.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await expectTouchTargets(canvas.getAllByRole('link'));
  },
};

export const DarkMode = {
  globals: { mode: 'dark' },
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe('dark');
    await expectCurrent(canvas, 'Rankings');
  },
};

// From 768px the Header shows the links in the bar and hides the menu button.
export const Desktop = {
  render: header,
  globals: desktop,
  play: async ({ canvas }) => {
    await expect(window.innerWidth).toBe(1024);
    await expect(canvas.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
    await expectCurrent(canvas, 'Rankings');
    await expectTouchTargets(within(canvas.getByRole('navigation')).getAllByRole('link'));
  },
};

// Below 768px only the menu button shows.
export const PhoneMenuClosed = {
  render: header,
  globals: phone,
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360);
    const button = canvas.getByRole('button', { name: 'Menu' });
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(button.getBoundingClientRect().width).toBeGreaterThanOrEqual(44);
    await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await expect(canvas.queryByRole('navigation', { name: 'Main' })).toBeNull();
    await expect(canvasElement.querySelector('dialog')).not.toHaveAttribute('open');
  },
};

async function openMenu({ canvas, canvasElement, userEvent }) {
  await expect(window.innerWidth).toBe(360);
  const button = canvas.getByRole('button', { name: 'Menu' });
  const dialog = canvasElement.querySelector('dialog');
  await userEvent.click(button);
  await waitFor(() => expect(dialog.matches(':modal')).toBe(true));
  return { button, dialog, menu: within(dialog) };
}

// The computed value of a color, to compare focus ring colors.
const colorIn = (element, value) => {
  const probe = document.createElement('span');
  probe.style.color = value;
  element.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
};

// The drawer is not part of the brand surface, so its focus ring is not the white (inverse) one.
async function expectLightSurfaceFocus(dialog) {
  await expect(document.documentElement.dataset.theme).not.toBe('dark');
  await expect(dialog.closest('[data-isa-surface="brand"]')).toBeNull();
  const body = dialog.querySelector('.isa-drawer__body');
  const ring = colorIn(body, 'var(--isa-focus-color, var(--isa-color-border-focus))');
  await expect(ring).toBe(colorIn(body, 'var(--isa-color-border-focus)'));
  await expect(ring).not.toBe(colorIn(body, 'var(--isa-color-border-focus-inverse)'));
}

// The drawer holds the same links as a vertical list and stays open.
export const PhoneMenuOpen = {
  render: header,
  globals: phone,
  play: async (context) => {
    const { dialog, menu } = await openMenu(context);
    await expect(dialog).toHaveAccessibleName('Menu');
    await expectLightSurfaceFocus(dialog);
    await expect(menu.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(menu.getByRole('list')).toHaveClass('isa-nav--vertical');
    await expect(menu.getByRole('button', { name: 'Close' })).toHaveFocus();
    await expectCurrent(menu, 'Rankings');
    await expectTouchTargets(menu.getAllByRole('link'));
  },
};

// Stands in for a router's link, so that the test page does not navigate.
const followed = fn();
function RouterLink({ onClick, ...rest }) {
  return <a {...rest} onClick={(event) => { event.preventDefault(); followed(rest.href); onClick?.(event); }} />;
}

// The close button, a click on the dimmed area and following a link all close the menu.
// Escape needs real keyboard input, which a play function cannot send.
export const PhoneMenuCloses = {
  render: header,
  globals: phone,
  args: { linkAs: RouterLink },
  play: async (context) => {
    const { userEvent } = context;
    const closers = [
      (dialog) => userEvent.click(within(dialog).getByRole('button', { name: 'Close' })),
      (dialog) => userEvent.click(dialog),
      (dialog) => userEvent.click(within(dialog).getByRole('link', { name: 'Judging' })),
    ];
    for (const close of closers) {
      const { button, dialog } = await openMenu(context);
      await close(dialog);
      await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
      await waitFor(() => expect(button).toHaveFocus());
    }
    await expect(followed).toHaveBeenLastCalledWith('#judging');
  },
};

export const PhoneMenuLongLabels = {
  render: header,
  args: { items: longItems },
  globals: phone,
  play: async (context) => {
    const { dialog, menu } = await openMenu(context);
    const body = dialog.querySelector('.isa-drawer__body');
    await expect(body.scrollWidth).toBeLessThanOrEqual(body.clientWidth);
    await expectTouchTargets(menu.getAllByRole('link'));
  },
};

export const PhoneMenuDarkMode = {
  render: header,
  globals: { ...phone, mode: 'dark' },
  play: async (context) => {
    const { menu } = await openMenu(context);
    await expect(document.documentElement.dataset.theme).toBe('dark');
    await expectCurrent(menu, 'Rankings');
  },
};
