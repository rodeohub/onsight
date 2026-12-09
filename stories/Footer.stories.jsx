import { expect } from 'storybook/test';
import { Footer } from '../react/index.js';
// White logo: the footer is green in both modes (assets/logos/README.md).
import logoDefault from '../assets/logos/isa-default/isa-default-white.svg';

// Placeholder pages.
const links = [
  { href: '#faq', label: 'Frequently asked questions' },
  { href: '#members', label: 'ISA members and partners' },
  { href: '#registration', label: 'Event registration' },
  { href: '#open-source', label: 'Open source' },
  { href: '#about', label: 'About ISA sports' },
  { href: '#contact', label: 'Contact us' },
];
const note = 'International Slackline Association';

// 64px is the smallest size allowed for the main logo. The footer's own space covers its clear space.
// The note below names the association, so the logo is decoration (alt="").
const logo = <img src={logoDefault} alt="" style={{ display: 'block', alignSelf: 'flex-start', height: 'var(--isa-space-16)', width: 'auto' }} />;

const phone = { viewport: { value: 'phone' } };

export default {
  title: 'Components/Footer',
  component: Footer,
  args: { links, note },
  // A footer spans the page, so cancel the preview's padding.
  decorators: [(Story) => <div style={{ margin: 'calc(var(--isa-space-6) * -1)' }}><Story /></div>],
  parameters: {
    viewport: { options: { phone: { name: 'Phone 360', styles: { width: '360px', height: '740px' } } } },
  },
};

const expectNoSidewaysScroll = () => expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);

// Half the height of the ISA mark, which is 208 of the logo's 441 units high.
async function expectLogo(canvas) {
  const img = canvas.getByRole('contentinfo').querySelector('img');
  await img.decode();
  const box = img.getBoundingClientRect();
  const footer = canvas.getByRole('contentinfo').getBoundingClientRect();
  const clear = (box.height * 208) / 441 / 2;
  const above = img.previousElementSibling.getBoundingClientRect();
  const below = img.nextElementSibling.getBoundingClientRect();
  await expect(box.height).toBeGreaterThanOrEqual(64);
  await expect(Math.abs(box.width / box.height - 568 / 441)).toBeLessThan(0.05);
  for (const space of [box.left - footer.left, box.top - above.bottom, below.top - box.bottom]) {
    await expect(space).toBeGreaterThanOrEqual(clear);
  }
}

export const Default = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Footer' })).toBeVisible();
    const found = canvas.getAllByRole('link');
    await expect(found).toHaveLength(6);
    for (const link of found) {
      await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
      await expect(getComputedStyle(link).textDecorationLine).toBe('underline');
    }
    await expect(canvas.getByText(note)).toBeVisible();
  },
};

export const NoteOnly = {
  args: { links: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('navigation')).toBeNull();
    await expect(canvas.getByRole('contentinfo')).toHaveTextContent(note);
  },
};

export const WithLogo = {
  args: { children: logo },
  play: async ({ canvas }) => expectLogo(canvas),
};

// One column of links at 360px.
export const Phone = {
  args: { children: logo },
  globals: phone,
  play: async ({ canvas }) => {
    await expect(window.innerWidth).toBe(360);
    const lefts = canvas.getAllByRole('link').map((link) => link.getBoundingClientRect().left);
    await expect(new Set(lefts).size).toBe(1);
    await expectLogo(canvas);
    await expectNoSidewaysScroll();
  },
};

export const LongText = {
  args: {
    links: [
      { href: '#rules', label: 'Rules and regulations for international Freestyle Highline and Speed Highline competitions' },
      { href: '#certification', label: 'Certification programs for slackline instructors, riggers and judges' },
      ...links.slice(0, 2),
    ],
    note: 'International Slackline Association. Placeholder small print that is long enough to run over several lines on a phone, to show how the note wraps.',
  },
  globals: phone,
  play: async ({ canvas }) => {
    await expect(window.innerWidth).toBe(360);
    const footer = canvas.getByRole('contentinfo');
    await expect(footer.scrollWidth).toBeLessThanOrEqual(footer.clientWidth);
    await expectNoSidewaysScroll();
  },
};

// In dark mode the footer is deep green (surface.brand) and keeps the white logo.
export const DarkMode = {
  args: { children: logo },
  globals: { mode: 'dark' },
  play: async ({ canvas, canvasElement }) => {
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--isa-color-surface-brand)';
    canvasElement.append(probe);
    await expect(getComputedStyle(canvas.getByRole('contentinfo')).backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
    probe.remove();
    await expectLogo(canvas);
  },
};
