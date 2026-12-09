import { expect, waitFor, within } from 'storybook/test';
import { Button, Header, SkipLink, ThemeToggle } from '../react/index.js';
// White logos: the header is green in both modes (assets/logos/README.md).
import logoWide from '../assets/logos/isa-wide/isa-wide-white.svg';

// The header sets the logo height itself: 32px on phones, 40px from 640px up. The header stays 64px high.
const logo = <img src={logoWide} alt="International Slackline Association" />;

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

// The logo keeps its proportions, its height for the viewport (32px below 640px, 40px from 640px)
// and the 64px header. The link is 44px high. Clear space is a recommendation, so only
// check that the logo does not touch the edge.
async function expectLogo(canvas, canvasElement) {
  const link = canvas.getByRole('link', { name: 'International Slackline Association, home' });
  const img = link.querySelector('img');
  await img.decode();
  const box = img.getBoundingClientRect();
  const bar = canvasElement.querySelector('header').getBoundingClientRect();
  await expect(box.height).toBe(window.innerWidth >= 640 ? 40 : 32);
  await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  await expect(Math.abs(box.width / box.height - 1158 / 208)).toBeLessThan(0.05);
  await expect(bar.height).toBe(64);
  for (const space of [box.left - bar.left, box.top - bar.top, bar.bottom - box.bottom]) {
    await expect(space).toBeGreaterThanOrEqual(8);
  }
}

const expectNoSidewaysScroll = () => expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);

// A product name as the brand: the link is named by its text.
export const Default = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('banner')).toHaveAttribute('data-isa-surface', 'brand');
    const brand = canvas.getByRole('link', { name: 'Sport Hub' });
    await expect(brand).toHaveAttribute('href', '#home');
    await expect(brand.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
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
// A text action in the bar (hidden below 768px, where it moves into the menu), then the theme switch.
const signIn = <Button variant="secondary" size="small" className="isa-header__bar-action">Sign in</Button>;
const menuSignIn = <Button variant="secondary">Sign in</Button>;

export const WithActions = {
  args: { ...withLogo, actions: <>{signIn}{search}{actions}</> },
  globals: desktop,
  play: async ({ canvas, canvasElement }) => {
    await expect(window.innerWidth).toBe(1024);
    const brand = canvas.getByRole('link', { name: 'International Slackline Association, home' }).getBoundingClientRect();
    const nav = canvas.getByRole('navigation', { name: 'Main' }).getBoundingClientRect();
    const end = canvasElement.querySelector('.isa-header__actions').getBoundingClientRect();
    await expect(brand.right).toBeLessThanOrEqual(nav.left);
    await expect(nav.right).toBeLessThanOrEqual(end.left);
    await expect(canvas.getByRole('button', { name: 'Sign in' })).toBeVisible();
    for (const name of ['Search', 'Dark mode']) {
      await expect(canvas.getByRole('button', { name }).getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    }
    await expectLogo(canvas, canvasElement);
  },
};

// At 360px the logo, the theme switch and the menu button fit; the text action is in the menu.
export const WithActionsPhone = {
  args: { ...withLogo, actions: <>{signIn}{actions}</>, menuActions: menuSignIn },
  globals: phone,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(window.innerWidth).toBe(360);
    await expectNoSidewaysScroll();
    await expectLogo(canvas, canvasElement);
    const bar = canvasElement.querySelector('header');
    await expect(within(bar).queryByRole('button', { name: 'Sign in' })).toBeNull();
    for (const name of ['Dark mode', 'Menu']) {
      const box = canvas.getByRole('button', { name }).getBoundingClientRect();
      await expect(box.width).toBe(44);
      await expect(box.height).toBe(44);
      await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    }
    const menu = canvas.getByRole('button', { name: 'Menu' });
    await userEvent.click(menu);
    const dialog = canvasElement.querySelector('dialog');
    await waitFor(() => expect(dialog.matches(':modal')).toBe(true));
    await expect(within(dialog).getByRole('button', { name: 'Sign in' })).toBeVisible();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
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
