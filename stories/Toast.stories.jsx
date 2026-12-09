import { useEffect, useRef } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button, ToastProvider, useToast } from '../react/index.js';

// Toasts come from a hook, so the demo shows `initial` once and has a button for one more.
function ToastDemo({ initial, message, variant, title, duration, buttonLabel }) {
  const toast = useToast();
  const shown = useRef(false);
  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    initial.forEach(({ message: text, ...options }) => toast(text, { duration: 0, ...options }));
  }, [initial, toast]);
  return <Button variant="neutral" onClick={() => toast(message, { variant, title, duration })}>{buttonLabel}</Button>;
}

// Static stories use duration 0 so the toasts stay on screen. Errors stay by default.
const info = { message: 'Registration closes in 2 days.' };
const success = { message: 'Results saved.', variant: 'success' };
const warning = { message: 'Your session ends in 5 minutes.', variant: 'warning' };
const danger = { message: 'Check your connection and try again.', title: 'Could not save', variant: 'danger', duration: undefined };
const all = [info, success, warning, danger];

export default {
  title: 'Components/Toast',
  component: ToastProvider,
  args: { initial: [], message: 'Results saved.', variant: 'success', buttonLabel: 'Show toast', regionLabel: 'Notifications', closeLabel: 'Close' },
  render: ({ regionLabel, closeLabel, ...args }) => (
    <ToastProvider regionLabel={regionLabel} closeLabel={closeLabel}>
      <ToastDemo {...args} />
    </ToastProvider>
  ),
};

const parts = (canvasElement) => {
  const canvas = within(canvasElement);
  const region = canvas.getByRole('region', { name: 'Notifications' });
  return {
    region,
    trigger: canvas.getByRole('button', { name: 'Show toast' }),
    toasts: () => [...region.querySelectorAll('.isa-toast')],
  };
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const gone = (toasts) => waitFor(() => expect(toasts()).toHaveLength(0), { timeout: 4000 });
const shows = (count) => async ({ canvasElement }) => {
  const { toasts } = parts(canvasElement);
  await waitFor(() => expect(toasts()).toHaveLength(count));
};

export const Info = { args: { initial: [info] }, play: shows(1) };
export const Success = { args: { initial: [success] }, play: shows(1) };
export const Warning = { args: { initial: [warning] }, play: shows(1) };
export const Danger = {
  args: { initial: [{ ...danger, title: undefined }] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Check your connection and try again.');
  },
};
export const WithTitle = {
  args: { initial: [{ ...success, title: 'Saved' }, danger] },
  play: shows(2),
};
export const LongText = {
  args: {
    initial: [{
      variant: 'warning',
      title: 'Registration for the Example Highline Open and Freestyle Championship is closing soon',
      message: 'Complete your athlete profile, upload your insurance document and confirm your disciplines before the deadline, otherwise your place goes to the next person on the waiting list. Reference: EXAMPLEREFERENCEWITHOUTSPACES0000000001.',
    }],
  },
  play: async (context) => {
    await shows(1)(context);
    const toast = parts(context.canvasElement).toasts()[0];
    await expect(toast.querySelector('.isa-toast__body').scrollWidth).toBeLessThanOrEqual(toast.querySelector('.isa-toast__body').clientWidth);
    await expect(toast.scrollWidth).toBeLessThanOrEqual(toast.clientWidth);
  },
};
export const Stacked = {
  args: { initial: all },
  play: async ({ canvasElement }) => {
    const { toasts } = parts(canvasElement);
    await waitFor(() => expect(toasts()).toHaveLength(4));
    // Only the error is an alert; the others are announced by the polite region.
    await expect(toasts().map((t) => t.getAttribute('role'))).toEqual([null, null, null, 'alert']);
    await expect(parts(canvasElement).region).toHaveAttribute('aria-live', 'polite');
  },
};

// More toasts than fit on a phone screen.
export const ManyOnPhone = {
  args: { initial: Array.from({ length: 10 }, (_, i) => ({ ...danger, title: `Could not save result ${i + 1}` })) },
  play: async ({ canvasElement }) => {
    const { region, toasts } = parts(canvasElement);
    await waitFor(() => expect(toasts()).toHaveLength(10));
    // The region scrolls instead of growing off screen, and the first and last close buttons are reachable.
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
    await expect(region.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    const closes = within(region).getAllByRole('button', { name: 'Close' });
    closes[9].focus();
    await expect(closes[9]).toHaveFocus();
    await expect(closes[9].getBoundingClientRect().bottom).toBeLessThanOrEqual(region.getBoundingClientRect().bottom + 1);
  },
};

// One toast taller than the region: it scrolls, and its close button is at the top.
export const VeryLongToast = {
  args: { initial: [{ ...danger, message: 'Complete your athlete profile, upload your insurance document and confirm your disciplines before the deadline. '.repeat(12) }] },
  play: async ({ canvasElement }) => {
    const { region, toasts } = parts(canvasElement);
    await waitFor(() => expect(toasts()).toHaveLength(1));
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
    await expect(region.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    const close = within(region).getByRole('button', { name: 'Close' });
    region.scrollTop = 0;
    await expect(close.getBoundingClientRect().top).toBeGreaterThanOrEqual(region.getBoundingClientRect().top);
  },
};

export const CloseButton = {
  args: { initial: [success, info] },
  play: async ({ canvasElement }) => {
    const { toasts } = parts(canvasElement);
    await waitFor(() => expect(toasts()).toHaveLength(2));
    await userEvent.click(within(toasts()[0]).getByRole('button', { name: 'Close' }));
    await expect(toasts()).toHaveLength(1);
    await expect(toasts()[0]).toHaveTextContent('Registration closes');
  },
};

// Timer stories use a short duration so the tests do not wait for the real 6 seconds.
export const AutoDismiss = {
  args: { duration: 400 },
  play: async ({ canvasElement }) => {
    const { trigger, toasts } = parts(canvasElement);
    await userEvent.click(trigger);
    await expect(toasts()).toHaveLength(1);
    await gone(toasts);
  },
};

// The synthetic hover runs the component's mouse handlers; it does not set CSS :hover.
export const PauseOnHover = {
  args: { duration: 800 },
  play: async ({ canvasElement }) => {
    const { trigger, toasts } = parts(canvasElement);
    await userEvent.click(trigger);
    await userEvent.hover(toasts()[0]);
    await wait(1600);
    await expect(toasts()).toHaveLength(1);
    await userEvent.unhover(toasts()[0]);
    await gone(toasts);
  },
};

export const PauseOnFocus = {
  args: { duration: 800 },
  play: async ({ canvasElement }) => {
    const { trigger, toasts } = parts(canvasElement);
    await userEvent.click(trigger);
    const close = within(toasts()[0]).getByRole('button', { name: 'Close' });
    close.focus();
    await expect(close).toHaveFocus();
    await wait(1600);
    await expect(toasts()).toHaveLength(1);
    close.blur();
    await gone(toasts);
  },
};

// Issue ISA-104, case 1: focus the close button, then hover and leave. Focus is still inside, so the toast stays.
export const FocusThenHover = {
  args: { duration: 800 },
  play: async ({ canvasElement }) => {
    const { trigger, toasts } = parts(canvasElement);
    await userEvent.click(trigger);
    const close = within(toasts()[0]).getByRole('button', { name: 'Close' });
    close.focus();
    await userEvent.hover(toasts()[0]);
    await userEvent.unhover(toasts()[0]);
    await wait(1600);
    await expect(toasts()).toHaveLength(1);
    close.blur();
    await gone(toasts);
  },
};

// Issue ISA-104, case 2: hover, focus the close button, then move focus away. The pointer is still over it, so it stays.
export const HoverThenFocus = {
  args: { duration: 800 },
  play: async ({ canvasElement }) => {
    const { trigger, toasts } = parts(canvasElement);
    await userEvent.click(trigger);
    await userEvent.hover(toasts()[0]);
    const close = within(toasts()[0]).getByRole('button', { name: 'Close' });
    close.focus();
    close.blur();
    await wait(1600);
    await expect(toasts()).toHaveLength(1);
    await userEvent.unhover(toasts()[0]);
    await gone(toasts);
  },
};

// After closing, focus goes to the next toast's close button, then the previous one, then back to the page.
export const FocusAfterClose = {
  args: { initial: [success, info] },
  play: async ({ canvasElement }) => {
    const { trigger, toasts } = parts(canvasElement);
    await waitFor(() => expect(toasts()).toHaveLength(2));
    trigger.focus();
    const [first, second] = toasts().map((t) => within(t).getByRole('button', { name: 'Close' }));
    first.focus();
    await userEvent.keyboard('{Enter}');
    await expect(toasts()).toHaveLength(1);
    await expect(second).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(toasts()).toHaveLength(0);
    await expect(trigger).toHaveFocus();
  },
};

export const DarkMode = { args: { initial: all }, globals: { mode: 'dark' }, play: shows(4) };

// ISA-108: a word or URL without spaces wraps inside the border.
const longWord = 'SlacklineweltmeisterschaftsranglistenverwaltungssystemSlacklineweltmeisterschaftsrangliste12345';
const longWordPlay = async (context) => {
  await shows(1)(context);
  const toast = parts(context.canvasElement).toasts()[0];
  const body = toast.querySelector('.isa-toast__body');
  await expect(body.scrollWidth).toBeLessThanOrEqual(body.clientWidth);
  await expect(toast.scrollWidth).toBeLessThanOrEqual(toast.clientWidth);
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
};
export const LongWord = {
  args: { initial: [{ variant: 'danger', title: longWord, message: `https://example.com/${longWord}` }] },
  play: longWordPlay,
};
export const LongWordDarkMode = { ...LongWord, globals: { mode: 'dark' } };
