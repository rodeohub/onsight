import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button, Dialog, TextField } from '../react/index.js';

// The component is controlled: a button opens it, onClose closes it.
// The link behind the dialog is there to show that the page stays out of reach while it is open.
function Controlled({ openLabel = 'Edit profile', openVariant = 'secondary', actions, children, ...args }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant={openVariant} onClick={() => setOpen(true)}>{openLabel}</Button>
      <p><a href="#behind">A link on the page behind</a></p>
      <Dialog {...args} open={open} onClose={close} actions={actions?.(close)}>{children}</Dialog>
    </>
  );
}

const saveActions = (close) => (
  <>
    <Button variant="neutral" onClick={close}>Cancel</Button>
    <Button onClick={close}>Save</Button>
  </>
);

const paragraphs = Array.from({ length: 20 }, (_, i) => (
  <p key={i}>Rule {i + 1}. Placeholder text about how athletes register, warm up and compete.</p>
));

export default {
  title: 'Components/Dialog',
  component: Dialog,
  args: { title: 'Edit profile', actions: saveActions, children: <p>Your public profile shows your name and club.</p> },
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
async function openDialog(canvasElement, name = 'Edit profile') {
  const { canvas, dialog } = parts(canvasElement);
  const opener = canvas.getByRole('button', { name });
  await userEvent.click(opener);
  await waitFor(() => expect(dialog.matches(':modal')).toBe(true));
  return { dialog, opener, inside: within(dialog) };
}

const open = async ({ canvasElement }) => {
  const { dialog, inside } = await openDialog(canvasElement);
  await expect(inside.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(dialog.contains(document.activeElement)).toBe(true);
};

export const Closed = {
  play: async ({ canvasElement }) => {
    const { dialog } = parts(canvasElement);
    await expect(dialog).not.toHaveAttribute('open');
    await expect(dialog).not.toBeVisible();
    // The content is only rendered while the dialog is open.
    await expect(dialog).toBeEmptyDOMElement();
  },
};

export const Open = {
  play: async ({ canvasElement }) => {
    const { dialog, inside } = await openDialog(canvasElement);
    await expect(dialog).toHaveAccessibleName('Edit profile');
    await expect(inside.getByRole('button', { name: 'Close' })).toHaveFocus();
  },
};

// Close button, footer button and a click on the dimmed area all close it and give focus back to the opener.
// Escape and the Tab key need real keyboard input, which a play function cannot send.
export const CloseAndReturnFocus = {
  play: async ({ canvasElement }) => {
    const closers = [
      (dialog) => userEvent.click(within(dialog).getByRole('button', { name: 'Close' })),
      (dialog) => userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' })),
      // A click whose target is the <dialog> itself is a click on the dimmed area.
      (dialog) => userEvent.click(dialog),
    ];
    for (const close of closers) {
      const { dialog, opener } = await openDialog(canvasElement);
      await close(dialog);
      await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
      await waitFor(() => expect(opener).toHaveFocus());
    }
  },
};

// A click inside the panel must not close it.
export const ClickInsideKeepsOpen = {
  play: async ({ canvasElement }) => {
    const { dialog, inside } = await openDialog(canvasElement);
    await userEvent.click(inside.getByRole('heading', { level: 2 }));
    await userEvent.click(inside.getByText('Your public profile shows your name and club.'));
    await expect(dialog.matches(':modal')).toBe(true);
  },
};

export const WithFormField = {
  args: { children: <TextField label="Display name" defaultValue="Athlete 1" /> },
  play: open,
};

// The safe choice comes first in the markup, the danger button last. On phones the danger button is on top.
export const DestructiveConfirm = {
  args: {
    openLabel: 'Withdraw from event',
    openVariant: 'danger-secondary',
    title: 'Withdraw from Slackline Open Example?',
    children: <p>Your place goes to the next athlete on the waiting list. You cannot undo this.</p>,
    actions: (close) => (
      <>
        <Button variant="neutral" onClick={close}>Keep my place</Button>
        <Button variant="danger" onClick={close}>Withdraw</Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const first = await openDialog(canvasElement, 'Withdraw from event');
    const names = [...first.dialog.querySelectorAll('.isa-dialog__footer button')].map((b) => b.textContent);
    await expect(names).toEqual(['Keep my place', 'Withdraw']);
    await expect(first.inside.getByRole('button', { name: 'Withdraw' })).toHaveClass('isa-button--danger');
    await userEvent.click(first.inside.getByRole('button', { name: 'Keep my place' }));
    await waitFor(() => expect(first.opener).toHaveFocus());
    // Leave it open for the accessibility check.
    await openDialog(canvasElement, 'Withdraw from event');
  },
};

// The body scrolls; the header and the footer stay in place.
// Known issue (ISA-56): a scrolling body with only text cannot be focused with the keyboard in every
// browser. Only that rule is off here (Roberto, 2026-12-09). Turn it on again when the component is fixed.
export const LongContent = {
  args: { openLabel: 'Read the rules', title: 'Contest rules', children: paragraphs },
  parameters: { a11y: { config: { rules: [{ id: 'scrollable-region-focusable', enabled: false }] } } },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    const { dialog, inside } = await openDialog(canvasElement, 'Read the rules');
    const body = dialog.querySelector('.isa-dialog__body');
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    body.scrollTop = body.scrollHeight;
    const panel = dialog.getBoundingClientRect();
    for (const name of ['Close', 'Save']) {
      const button = inside.getByRole('button', { name }).getBoundingClientRect();
      await expect(button.top).toBeGreaterThanOrEqual(panel.top);
      await expect(button.bottom).toBeLessThanOrEqual(panel.bottom);
    }
    await expect(panel.height).toBeLessThanOrEqual(window.innerHeight);
    body.scrollTop = 0;
  },
};

export const LongTitle = {
  args: {
    title: 'Withdraw your registration from the International Freestyle Highline and Speed Highline Championship Example?',
  },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    const { dialog, inside } = await openDialog(canvasElement);
    // The title wraps and the close button stays inside the panel.
    const close = inside.getByRole('button', { name: 'Close' }).getBoundingClientRect();
    await expect(close.right).toBeLessThanOrEqual(dialog.getBoundingClientRect().right);
    await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth);
  },
};

export const DarkMode = {
  globals: { mode: 'dark' },
  play: async ({ canvasElement }) => {
    const { dialog } = await openDialog(canvasElement);
    // dialog.css paints the panel with surface.raised.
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

// A dialog placed inside a brand surface keeps the normal focus ring on its own light panel.
// Only the attribute is set, without the brand background, which is enough to change the ring.
export const InsideBrandSurface = {
  decorators: [(Story) => <div data-isa-surface="brand"><Story /></div>],
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    const { dialog } = await openDialog(canvasElement);
    const body = dialog.querySelector('.isa-dialog__body');
    const ring = () => colorIn(body, 'var(--isa-focus-color, var(--isa-color-border-focus))');
    const normal = colorIn(body, 'var(--isa-color-border-focus)');
    const inverse = colorIn(body, 'var(--isa-color-border-focus-inverse)');
    await expect(normal).not.toBe(inverse);
    await expect(ring()).toBe(normal);
    // A dialog that sets its own surface still gets the inverse ring.
    dialog.setAttribute('data-isa-surface', 'inverse');
    await expect(ring()).toBe(inverse);
    dialog.removeAttribute('data-isa-surface');
  },
};

// ISA-108: a word or URL without spaces wraps. The title does not push the close button out of the panel.
const longWord = 'SlacklineweltmeisterschaftsranglistenverwaltungssystemSlacklineweltmeisterschaftsrangliste12345';
const longWordPlay = async ({ canvasElement }) => {
  const { dialog, inside } = await openDialog(canvasElement);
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
