import { useLayoutEffect } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button, Header, ThemeToggle, useTheme } from '../react/index.js';

// The switch remembers the choice in localStorage and sets data-theme on <html>.
// The Mode toolbar sets data-theme too. The switch follows every change of data-theme and of the device
// setting (in system mode), so it also stays right when the toolbar or another switch changes the mode.
const KEY = 'isa-theme';
const clearChoice = () => localStorage.removeItem(KEY);
const theme = () => document.documentElement.dataset.theme;
const deviceIsDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
const toggleIn = (canvasElement) => within(canvasElement).getByRole('button', { name: /dark mode/i });

// The mode the story started in (the toolbar can be light or dark), once the switch shows it.
async function startMode(button) {
  const dark = theme() === 'dark';
  await waitFor(() => expect(button).toHaveAttribute('aria-pressed', String(dark)));
  return dark;
}

// Click away from the starting mode and back again.
async function toggleTwice(button) {
  const dark = await startMode(button);
  await userEvent.click(button);
  await expectChoice(button, !dark);
  await userEvent.click(button);
  await expectChoice(button, dark);
}

// Wait until the switch, <html> and the saved choice agree.
async function expectChoice(button, dark) {
  await waitFor(() => expect(button).toHaveAttribute('aria-pressed', String(dark)));
  await expect(theme()).toBe(dark ? 'dark' : 'light');
  await expect(localStorage.getItem(KEY)).toBe(dark ? 'dark' : 'light');
}

export default {
  title: 'Components/Theme',
  component: ThemeToggle,
  // No saved choice may leak into or out of a story.
  beforeEach: () => {
    clearChoice();
    return clearChoice;
  },
};

// Icon only (the default): the label is the accessible name.
export const Light = {
  globals: { mode: 'light' },
  play: async ({ canvasElement }) => {
    const button = toggleIn(canvasElement);
    await expect(button).toHaveAccessibleName('Dark mode');
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await expect(localStorage.getItem(KEY)).toBeNull();
    await toggleTwice(button);
  },
};

export const DarkMode = {
  globals: { mode: 'dark' },
  play: async ({ canvasElement }) => {
    const button = toggleIn(canvasElement);
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'true'));
    await expect(localStorage.getItem(KEY)).toBeNull();
  },
};

// Like a project page that starts with <html data-theme="system">. The preview sets data-theme
// from the toolbar, so this story sets it again before the switch reads it.
function SystemPage({ children }) {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = 'system';
  }, []);
  return children;
}
export const System = {
  args: { showLabel: true },
  decorators: [(Story) => <SystemPage><Story /></SystemPage>],
  play: async ({ canvasElement }) => {
    const button = toggleIn(canvasElement);
    await expect(theme()).toBe('system');
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', String(deviceIsDark())));
    await expect(localStorage.getItem(KEY)).toBeNull();
  },
};

// A choice saved on an earlier visit wins over the starting mode (here: light).
export const SavedChoice = {
  args: { showLabel: true },
  beforeEach: () => localStorage.setItem(KEY, 'dark'),
  play: async ({ canvasElement }) => {
    await expectChoice(toggleIn(canvasElement), true);
  },
};

// Outside the header: a normal button with the words "Dark mode" (showLabel). Pressed shows the selected colors and a border.
export const VisibleLabel = {
  args: { showLabel: true },
  play: async ({ canvasElement }) => {
    const button = toggleIn(canvasElement);
    await expect(button).toHaveTextContent('Dark mode');
    await expect(button).not.toHaveAttribute('aria-label');
    await toggleTwice(button);
  },
};

const inHeader = () => (
  <Header brand="Sport Hub" brandHref="#home" actions={<ThemeToggle className="isa-header__button" />} />
);
export const InHeader = {
  render: inHeader,
  play: async ({ canvasElement }) => {
    const button = toggleIn(canvasElement);
    await expect(button).toHaveClass('isa-header__button');
    await toggleTwice(button);
  },
};
export const InHeaderDarkMode = {
  render: inHeader,
  globals: { mode: 'dark' },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(toggleIn(canvasElement)).toHaveAttribute('aria-pressed', 'true'));
  },
};

// A project's own control built on the hook.
function OwnControl() {
  const [dark, setDark] = useTheme();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--isa-space-3)' }}>
      <Button variant="neutral" onClick={() => setDark(false)}>Use light</Button>
      <Button variant="neutral" onClick={() => setDark(true)}>Use dark</Button>
      <span role="status">{dark ? 'Dark' : 'Light'} mode is on</span>
    </div>
  );
}
export const UseThemeHook = {
  render: () => <OwnControl />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const startDark = theme() === 'dark';
    // Switch to the other mode and back.
    for (const dark of [!startDark, startDark]) {
      const name = dark ? 'Dark' : 'Light';
      await userEvent.click(canvas.getByRole('button', { name: `Use ${name.toLowerCase()}` }));
      await expect(canvas.getByRole('status')).toHaveTextContent(`${name} mode is on`);
      await expect(theme()).toBe(name.toLowerCase());
      await expect(localStorage.getItem(KEY)).toBe(name.toLowerCase());
    }
  },
};

// The native disabled attribute is passed on. A disabled switch cannot change anything.
export const Disabled = {
  args: { showLabel: true, disabled: true },
  play: async ({ canvasElement }) => {
    const button = toggleIn(canvasElement);
    await expect(button).toBeDisabled();
    const dark = await startMode(button);
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(button).toHaveAttribute('aria-pressed', String(dark));
    await expect(theme()).toBe(dark ? 'dark' : 'light');
    await expect(localStorage.getItem(KEY)).toBeNull();
  },
};

// A long translated name wraps inside the button on a phone.
export const LongLabel = {
  args: { showLabel: true, label: 'Use dark mode on this device for all rankings, results and athlete pages' },
};

// Two switches on one page stay in step: clicking one updates the other.
export const TwoSwitches = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--isa-space-3)' }}>
      <ThemeToggle showLabel label="Dark mode (first)" />
      <ThemeToggle showLabel label="Dark mode (second)" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('button', { name: /first/ });
    const second = canvas.getByRole('button', { name: /second/ });
    const dark = await startMode(first);
    await waitFor(() => expect(second).toHaveAttribute('aria-pressed', String(dark)));
    await userEvent.click(first);
    await waitFor(() => expect(second).toHaveAttribute('aria-pressed', String(!dark)));
    await expectChoice(first, !dark);
    await userEvent.click(second);
    await waitFor(() => expect(first).toHaveAttribute('aria-pressed', String(dark)));
    await expectChoice(second, dark);
  },
};

// A script that sets data-theme (here the play function) updates the switch.
export const OutsideChange = {
  args: { showLabel: true },
  play: async ({ canvasElement }) => {
    const button = toggleIn(canvasElement);
    await startMode(button);
    document.documentElement.dataset.theme = 'dark';
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'true'));
    document.documentElement.dataset.theme = 'light';
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'false'));
  },
};

// Pressed with a visible label, in the mode the toolbar sets.
export const PressedWithLabel = {
  args: { showLabel: true },
  beforeEach: () => localStorage.setItem(KEY, 'dark'),
  play: async ({ canvasElement }) => {
    await expectChoice(toggleIn(canvasElement), true);
  },
};

// A disabled switch in the header has its own style (no hover, no pressed ring).
export const InHeaderDisabled = {
  render: () => (
    <Header brand="Sport Hub" brandHref="#home" actions={<ThemeToggle className="isa-header__button" disabled />} />
  ),
  play: async ({ canvasElement }) => {
    await expect(toggleIn(canvasElement)).toBeDisabled();
  },
};
