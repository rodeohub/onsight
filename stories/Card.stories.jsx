import { expect } from 'storybook/test';
import { Avatar, Card, CardGrid, Badge, Button } from '../react/index.js';

// A plain inline picture, so the stories need no network.
const image = {
  src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 180'><rect width='320' height='180' fill='%23d9e6dd'/><path d='M0 120 L90 60 L170 110 L240 50 L320 100 V180 H0Z' fill='%23527a63'/></svg>",
  alt: 'Mountain valley with a highline between two peaks',
};

export default {
  title: 'Components/Card',
  component: Card,
  args: { title: 'Swiss Highline Open', meta: 'Bern, Switzerland · 14 to 16 August', children: <p>Open competition for all levels, with a youth category.</p> },
  argTypes: { layout: { control: 'inline-radio', options: ['vertical', 'horizontal'] }, mediaFit: { control: 'inline-radio', options: ['cover', 'natural'] }, titleAs: { control: 'select', options: ['h2', 'h3', 'h4', 'h5', 'h6'] } },
  decorators: [(Story) => <div style={{ maxWidth: 720 }}><Story /></div>],
  parameters: { viewport: { options: { phone: { name: 'Phone 360', styles: { width: '360px', height: '740px' } }, small: { name: 'Small 600', styles: { width: '600px', height: '800px' } }, desktop: { name: 'Desktop 1024', styles: { width: '1024px', height: '768px' } } } } },
};

export const Default = {};
export const WithImage = { args: { image } };
export const Clickable = { args: { image, href: '/events/42' } };
export const Elevated = { args: { image, elevated: true } };
export const Horizontal = { args: { image, layout: 'horizontal' } };
export const WithFooter = {
  args: { image, footer: <><Badge color="blue">Highline</Badge> <Button size="small" variant="secondary">Register</Button></> },
};
export const LongTitle = {
  args: { image, title: 'European Slackline Championship with the highline, trickline and waterline competitions' },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
};
export const Grid = {
  render: () => (
    <CardGrid>
      {['Swiss Highline Open', 'Trickline Masters', 'Waterline Cup'].map((t) => (
        <Card key={t} title={t} image={image} meta="August" href="#" />
      ))}
    </CardGrid>
  ),
  decorators: [(Story) => <div style={{ maxWidth: 960 }}><Story /></div>],
};

const box = (el) => el.getBoundingClientRect();
const parts = (card) => ({ card, media: card.querySelector('.isa-card__media'), body: card.querySelector('.isa-card__body') });
const expectSideBySide = async (card) => {
  const { media, body } = parts(card);
  await expect(box(body).left).toBeGreaterThanOrEqual(box(media).right - 1);
};
const expectStacked = async (card) => {
  const { media, body } = parts(card);
  await expect(box(body).top).toBeGreaterThanOrEqual(box(media).bottom - 1);
};
const within = (width) => [(Story) => <div style={{ width, maxWidth: '100%' }}><Story /></div>];

// Pictures always fill the area, also when their shape does not match it.
const tall = {
  src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='300'><rect width='200' height='300' fill='%23527a63'/><circle cx='100' cy='150' r='90' fill='%23d9e6dd'/></svg>",
  alt: 'Pale circle on a green background',
};
export const TallImageFills = {
  args: { image: tall },
  decorators: within(320),
  play: async ({ canvas }) => {
    const img = canvas.getByRole('img');
    const { media } = parts(canvas.getByRole('article'));
    await expect(getComputedStyle(img).objectFit).toBe('cover');
    await expect(box(img).width).toBe(box(media).width);
    await expect(box(img).height).toBe(box(media).height);
  },
};

export const PictureElementFills = {
  args: { media: <picture><img {...tall} /></picture> },
  decorators: within(320),
  play: async ({ canvas }) => {
    const img = canvas.getByRole('img');
    const { media } = parts(canvas.getByRole('article'));
    await expect(getComputedStyle(img).objectFit).toBe('cover');
    await expect([box(img).width, box(img).height]).toEqual([box(media).width, box(media).height]);
  },
};

const avatar = <Avatar name="Athlete One" size="large" decorative />;
const athlete = { title: 'Athlete One', meta: 'Switzerland', children: null, href: '#', media: avatar, mediaFit: 'natural' };
export const SmallMedia = {
  args: athlete,
  decorators: within(320),
  play: async ({ canvas }) => {
    const { media } = parts(canvas.getByRole('article'));
    await expect(box(media.firstElementChild).width).toBe(80);
    await expect(box(media).height).toBe(96); // 80px avatar and 16px padding above
  },
};
export const SmallMediaHorizontal = {
  render: (args) => <div className="isa-card-container"><Card {...args} /></div>,
  args: { ...athlete, layout: 'horizontal' },
  globals: { viewport: { value: 'small' } },
  decorators: within(320),
  play: async ({ canvas }) => {
    const card = canvas.getByRole('article');
    const { media } = parts(card);
    const photo = box(media.firstElementChild);
    await expectSideBySide(card);
    await expect(box(card).height).toBe(114); // 80px avatar, 16px padding above and below, 1px borders
    await expect(photo.top - box(card).top).toBe(17);
    await expect(box(card).bottom - photo.bottom).toBe(17);
  },
};
export const SmallMediaDark = { ...SmallMediaHorizontal, globals: { ...SmallMediaHorizontal.globals, mode: 'dark' } };

// What next/image renders with fill: an absolutely positioned image.
export const FillImage = {
  args: { href: '#', media: <img {...image} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} /> },
  decorators: within(320),
  play: async ({ canvas }) => {
    const { media } = parts(canvas.getByRole('article'));
    await expect(box(canvas.getByRole('img')).height).toBe(box(media).height);
  },
};

const horizontalGrid = (count) => (args) => (
  <CardGrid style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
    {['Swiss Highline Open', 'Trickline Masters', 'Waterline Cup'].slice(0, count).map((t) => <Card key={t} {...args} title={t} />)}
  </CardGrid>
);
export const HorizontalInNarrowColumns = {
  render: horizontalGrid(3),
  globals: { viewport: { value: 'desktop' } },
  args: { image, layout: 'horizontal' },
  decorators: within(900),
  play: async ({ canvas }) => { for (const card of canvas.getAllByRole('article')) await expectStacked(card); },
};
// Below 640px the screen rule alone would stack these two; above it, it would put the next two side by side.
export const HorizontalInWideColumn = {
  render: horizontalGrid(1),
  args: { image, layout: 'horizontal' },
  globals: { viewport: { value: 'small' } },
  decorators: within(480),
  play: async ({ canvas }) => {
    await expect(window.innerWidth).toBe(600);
    await expectSideBySide(canvas.getByRole('article'));
  },
};
const inContainer = (args) => <div className="isa-card-container"><Card {...args} /></div>;
export const ContainerWide = { ...HorizontalInWideColumn, render: inContainer };
export const ContainerNarrow = {
  render: inContainer,
  args: { image, layout: 'horizontal' },
  globals: { viewport: { value: 'desktop' } },
  decorators: within(320),
  play: async ({ canvas }) => {
    await expect(window.innerWidth).toBe(1024);
    await expectStacked(canvas.getByRole('article'));
  },
};
// A container gets no width from its content, so it must fill its parent: no collapse, no overflow.
const noOverflow = async (canvas) => {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  for (const card of canvas.getAllByRole('article')) {
    await expect(box(card).width).toBeGreaterThan(100);
    await expect(box(card).left).toBeGreaterThanOrEqual(0);
  }
};
export const ContainerInFlexRow = {
  render: (args) => <div style={{ display: 'flex' }}>{inContainer(args)}</div>,
  args: { image, layout: 'horizontal' },
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvas }) => { await expect(box(canvas.getByRole('article')).width).toBe(720); },
};
export const ContainerInWrappersPhone = {
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
      <section>{inContainer(args)}</section>
      <section>{inContainer(args)}</section>
      <div style={{ gridColumn: '1 / -1', display: 'grid', placeItems: 'center' }}>{inContainer(args)}</div>
    </div>
  ),
  args: { image, layout: 'horizontal', children: null },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => noOverflow(canvas),
};
export const ContainerWithMargin = {
  render: (args) => <div className="isa-card-container" style={{ marginInline: 24 }}><Card {...args} /></div>,
  args: { image, layout: 'horizontal' },
  decorators: within(320),
  play: async ({ canvas }) => { await expect(box(canvas.getByRole('article')).width).toBe(272); },
};
export const AutoColumn = {
  render: (args) => <CardGrid style={{ gridTemplateColumns: 'auto 1fr' }}><Card {...args} /><Card {...args} /></CardGrid>,
  args: { image, layout: 'horizontal', children: null },
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvas }) => { await expect(box(canvas.getAllByRole('article')[0]).width).toBe(280); },
};
export const RestyledGridPhone = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      <CardGrid style={{ justifyItems: 'center' }}><Card {...args} /></CardGrid>
      <CardGrid style={{ display: 'flex' }}><Card {...args} /><Card {...args} /></CardGrid>
    </div>
  ),
  args: { image, layout: 'horizontal', children: null },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => noOverflow(canvas),
};

// An image instead of an avatar: no background, never wider than its share of the card.
export const SmallMediaLargeImage = {
  render: inContainer,
  args: { ...athlete, media: undefined, image: { ...image, width: 600, height: 338 }, layout: 'horizontal' },
  decorators: within(320),
  play: async ({ canvas }) => {
    const card = canvas.getByRole('article');
    const { media, body } = parts(card);
    await expect(getComputedStyle(media).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(box(media).width).toBeLessThanOrEqual(box(card).width * 0.6);
    await expect(box(canvas.getByRole('img')).right).toBeLessThanOrEqual(box(body).left);
    await expect(box(canvas.getByRole('img')).bottom).toBeLessThanOrEqual(box(card).bottom);
  },
};
export const SmallMediaImageNarrow = {
  args: { ...athlete, media: undefined, image: { ...image, width: 600, height: 338 } },
  decorators: within(240),
  play: async ({ canvas }) => {
    const { media } = parts(canvas.getByRole('article'));
    await expect(box(canvas.getByRole('img')).width).toBe(box(media).width - 32); // 16px padding on both sides
  },
};
// Plain HTML: the avatar class directly on an image that is not square.
export const SmallMediaAvatarImage = {
  args: { ...athlete, media: <img className="isa-avatar isa-avatar--large" {...tall} width="200" height="300" /> },
  decorators: within(320),
  play: async ({ canvas }) => {
    const img = canvas.getByRole('img');
    await expect([box(img).width, box(img).height]).toEqual([80, 80]);
    await expect(getComputedStyle(img).objectFit).toBe('cover'); // cropped, not squashed
  },
};
export const SmallMediaVeryNarrow = {
  render: inContainer,
  args: { ...athlete, layout: 'horizontal' },
  globals: { viewport: { value: 'desktop' } },
  decorators: within(240),
  play: async ({ canvas }) => {
    const card = canvas.getByRole('article');
    await expectStacked(card);
    await expect(box(parts(card).media).width).toBe(card.clientWidth); // the 60% cap is only for side by side
  },
};

// Plain HTML only: React always puts the media first. The title link still covers the image.
export const MediaAfterBody = {
  render: () => (
    <article className="isa-card">
      <div className="isa-card__body"><h3 className="isa-card__title"><a className="isa-card__link" href="#">Swiss Highline Open</a></h3></div>
      <div className="isa-card__media"><img {...image} /></div>
    </article>
  ),
  decorators: within(320),
  play: async ({ canvas }) => {
    const img = box(canvas.getByRole('img'));
    await expect(document.elementFromPoint(img.left + img.width / 2, img.top + img.height / 2)).toBe(canvas.getByRole('link'));
  },
};

// The contests of an event: small cards as links, the open one selected.
const icon = <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path d="M2 22 Q16 26 30 22 M16 6 V22 M8 12 H24" fill="none" stroke="currentColor" strokeWidth="2" /></svg>;
const contests = [['Freestyle', 'Women'], ['Trickline', 'Women'], ['Speed Highline', 'Men'], ['Trickline Transfer', 'Mixed']];
export const SmallSelected = {
  render: () => (
    <CardGrid size="small">
      {contests.map(([title, meta], i) => (
        <Card key={title} size="small" title={title} meta={meta} href="#" selected={i === 0} media={icon} mediaFit="natural" />
      ))}
    </CardGrid>
  ),
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole('link');
    await expect(first).toHaveAttribute('aria-current', 'true');
    await expect(second).not.toHaveAttribute('aria-current');
    const [a, b] = canvas.getAllByRole('article').map((el) => getComputedStyle(el));
    await expect(a.backgroundColor).not.toBe(b.backgroundColor);
    await expect(a.borderTopColor).not.toBe(b.borderTopColor);
  },
};
export const SmallSelectedDark = { ...SmallSelected, globals: { mode: 'dark' } };
export const SmallGridPhone = {
  render: SmallSelected.render,
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    const cards = canvas.getAllByRole('article').map(box);
    await expect(cards[1].top).toBe(cards[0].top); // two per row
    await expect(cards[2].top).toBeGreaterThan(cards[0].top);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
};
export const SelectedLarge = { args: { image, href: '/events/42', selected: true } };
