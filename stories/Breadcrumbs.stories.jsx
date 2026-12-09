import { expect } from 'storybook/test';
import { Breadcrumbs } from '../react/index.js';

// Placeholder pages. Every item has its own href: the component uses it as the key.
const short = [
  { href: '#home', label: 'Home' },
  { href: '#competitions', label: 'Competitions' },
  { href: '#results', label: 'Results' },
];
const long = [
  { href: '#home', label: 'Home' },
  { href: '#competitions', label: 'Competitions' },
  { href: '#season', label: 'Season 2026' },
  { href: '#event', label: 'Example Highline Open' },
  { href: '#discipline', label: 'Freestyle Highline' },
  { href: '#category', label: 'Women' },
  { href: '#results', label: 'Results' },
];
const longLabels = [
  { href: '#home', label: 'Home' },
  { href: '#event', label: 'International Freestyle Highline and Speed Highline Championship Example' },
  { href: '#results', label: 'Qualification results for the women category, including all rounds and protests' },
];

export default {
  title: 'Components/Breadcrumbs',
  component: Breadcrumbs,
  args: { items: short },
  parameters: {
    viewport: { options: { phone: { name: 'Phone 360', styles: { width: '360px', height: '740px' } } } },
  },
};

// The last item is the current page: marked with aria-current and not a link.
async function expectTrail(canvas, items) {
  await expect(canvas.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
  await expect(canvas.getAllByRole('listitem')).toHaveLength(items.length);
  await expect(canvas.getAllByRole('link')).toHaveLength(items.length - 1);
  const current = canvas.getByText(items.at(-1).label);
  await expect(current).toHaveAttribute('aria-current', 'page');
  await expect(current.closest('a')).toBeNull();
}

// On a phone the trail wraps, nothing sticks out sideways and every level stays visible.
async function expectWrapped(canvas) {
  await expect(window.innerWidth).toBe(360);
  const rows = canvas.getAllByRole('listitem');
  await expect(rows.at(-1).getBoundingClientRect().bottom).toBeGreaterThan(rows[0].getBoundingClientRect().bottom);
  const nav = canvas.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  for (const row of rows) {
    await expect(row).toBeVisible();
    await expect(row.getBoundingClientRect().right).toBeLessThanOrEqual(nav.getBoundingClientRect().right + 1);
  }
}

// Tab goes through the links from the top level down; the current page is skipped.
export const ShortTrail = {
  play: async ({ canvas, userEvent }) => {
    await expectTrail(canvas, short);
    const links = canvas.getAllByRole('link');
    for (const link of links) {
      await userEvent.tab();
      await expect(link).toHaveFocus();
      await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    }
    await userEvent.tab();
    await expect(canvas.getByText('Results')).not.toHaveFocus();
  },
};

export const LongTrailOnPhone = {
  args: { items: long },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    await expectTrail(canvas, long);
    await expectWrapped(canvas);
  },
};

export const LongLabelsOnPhone = {
  args: { items: longLabels },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    await expectTrail(canvas, longLabels);
    await expectWrapped(canvas);
  },
};

export const DarkMode = {
  args: { items: long },
  globals: { mode: 'dark' },
  play: async ({ canvas }) => {
    await expectTrail(canvas, long);
    await expect(document.documentElement.dataset.theme).toBe('dark');
  },
};

// ISA-108: a word without spaces wraps inside its item instead of widening the page.
const longWordTrail = [
  { href: '#home', label: 'Home' },
  { href: '#event', label: 'SlacklineweltmeisterschaftsranglistenverwaltungssystemSlacklineweltmeisterschaftsrangliste12345' },
  { href: '#results', label: 'ErgebnisseSlacklineweltmeisterschaftsrangliste12345ErgebnisseSlacklineweltmeisterschaftsrangliste' },
];
const longWordPlay = async ({ canvas }) => {
  await expectTrail(canvas, longWordTrail);
  const nav = canvas.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
};
export const LongWordOnPhone = {
  args: { items: longWordTrail },
  globals: { viewport: { value: 'phone' } },
  play: longWordPlay,
};
export const LongWordOnPhoneDarkMode = {
  args: { items: longWordTrail },
  globals: { viewport: { value: 'phone' }, mode: 'dark' },
  play: longWordPlay,
};
