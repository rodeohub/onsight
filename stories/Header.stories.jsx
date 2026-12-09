import { expect } from 'storybook/test';
import { Header, SkipLink, ThemeToggle } from '../react/index.js';
// White logos: the header is green in both modes (assets/logos/README.md).
import logoWide from '../assets/logos/isa-wide/isa-wide-white.svg';

// 32px is the smallest size allowed for the wide logo. At that size the header's own
// space (16px) is the clear space the logo needs, half of its height.
const logo = <img src={logoWide} alt="International Slackline Association" style={{ height: 'var(--isa-space-8)' }} />;

// Placeholder pages. The Navigation stories cover the links and the phone menu.
const items = [
  { href: '#rankings', label: 'Rankings', current: true },
  { href: '#competitions', label: 'Competitions' },
];

const phone = { viewport: { value: 'phone' } };
const desktop = { viewport: { value: 'desktop' } };

export default {
  title: 'Components/Header',
  component: Header,
  args: { brand: 'Sport Hub', brandHref: '#home', items },
  // A header spans the page, so cancel the preview's padding.
  decorators: [(Story) => <div style={{ margin: 'calc(var(--isa-space-6) * -1)' }}><Story /></div>],
  parameters: {
    viewport: {
      options: {
        phone: { name: 'Phone 360', styles: { width: '360px', height: '740px' } },
        desktop: { name: 'Desktop 1024', styles: { width: '1024px', height: '768px' } },
      },
    },
  },
};

const withLogo = { brand: logo, brandLabel: 'International Slackline Association, home' };
const actions = <ThemeToggle className="isa-header__button" />;

// The logo keeps its proportions, its minimum height and its clear space.
async function expectLogo(canvas, canvasElement) {
  const link = canvas.getByRole('link', { name: 'International Slackline Association, home' });
  const img = link.querySelector('img');
  await img.decode();
  const box = img.getBoundingClientRect();
  const bar = canvasElement.querySelector('header').getBoundingClientRect();
  await expect(box.height).toBeGreaterThanOrEqual(32);
  await expect(Math.abs(box.width / box.height - 1158 / 208)).toBeLessThan(0.05);
  for (const space of [box.left - bar.left, box.top - bar.top, bar.bottom - box.bottom]) {
    await expect(space).toBeGreaterThanOrEqual(box.height / 2);
  }
}

const expectNoSidewaysScroll = () => expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);

// A product name as the brand: the link is named by its text.
export const Default = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('banner')).toHaveAttribute('data-isa-surface', 'brand');
    await expect(canvas.getByRole('link', { name: 'Sport Hub' })).toHaveAttribute('href', '#home');
  },
};

export const BrandOnly = {
  args: { items: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('navigation')).toBeNull();
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

export const WithLogo = {
  args: withLogo,
  globals: desktop,
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(1024);
    await expectLogo(canvas, canvasElement);
  },
};

// Brand at the start, then the links, then the actions at the end.
const search = (
  <button type="button" className="isa-header__button" aria-label="Search">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
  </button>
);
export const WithActions = {
  args: { actions: <>{search}{actions}</> },
  globals: desktop,
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(1024);
    const brand = canvas.getByRole('link', { name: 'Sport Hub' }).getBoundingClientRect();
    const nav = canvas.getByRole('navigation', { name: 'Main' }).getBoundingClientRect();
    const end = canvasElement.querySelector('.isa-header__actions').getBoundingClientRect();
    await expect(brand.right).toBeLessThanOrEqual(nav.left);
    await expect(nav.right).toBeLessThanOrEqual(end.left);
    for (const name of ['Search', 'Dark mode']) {
      await expect(canvas.getByRole('button', { name }).getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    }
  },
};

// Below 768px: logo, actions and the menu button fit on one line at 360px.
export const Phone = {
  args: { ...withLogo, actions },
  globals: phone,
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(360);
    const menu = canvas.getByRole('button', { name: 'Menu' }).getBoundingClientRect();
    await expect(canvas.queryByRole('navigation', { name: 'Main' })).toBeNull();
    await expect(menu.right).toBeLessThanOrEqual(window.innerWidth);
    await expect(canvas.getByRole('button', { name: 'Dark mode' }).getBoundingClientRect().right).toBeLessThanOrEqual(menu.left);
    await expectLogo(canvas, canvasElement);
    await expectNoSidewaysScroll();
  },
};

// A long name wraps and leaves the controls at full size.
export const LongText = {
  args: { brand: 'International Freestyle Highline and Speed Highline Championship Example', actions },
  globals: phone,
  play: async ({ canvas }) => {
    await expect(window.innerWidth).toBe(360);
    for (const name of ['Dark mode', 'Menu']) {
      const box = canvas.getByRole('button', { name }).getBoundingClientRect();
      await expect(box.width).toBeGreaterThanOrEqual(44);
      await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    }
    await expectNoSidewaysScroll();
  },
};

// In dark mode the header is deep green (surface.brand) and keeps the white logo.
export const DarkMode = {
  args: { ...withLogo, actions },
  globals: { ...desktop, mode: 'dark' },
  play: async ({ canvas, canvasElement }) => {
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--isa-color-surface-brand)';
    canvasElement.append(probe);
    await expect(getComputedStyle(canvas.getByRole('banner')).backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
    probe.remove();
    await expectLogo(canvas, canvasElement);
  },
};

// The skip link comes before the header and shows only when it has focus.
export const WithSkipLink = {
  render: (args) => (
    <>
      <SkipLink />
      <Header {...args} />
      <main id="main" tabIndex={-1} style={{ padding: 'var(--isa-space-4)' }}>Page content</main>
    </>
  ),
  play: async ({ canvas }) => {
    const skip = canvas.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toHaveAttribute('href', '#main');
    await expect(skip.getBoundingClientRect().bottom).toBeLessThanOrEqual(0);
    skip.focus();
    await expect(skip.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
  },
};
