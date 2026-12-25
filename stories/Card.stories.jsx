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
  argTypes: { layout: { control: 'inline-radio', options: ['vertical', 'horizontal'] }, mediaFit: { control: 'inline-radio', options: ['cover', 'contain', 'natural'] }, titleAs: { control: 'select', options: ['h2', 'h3', 'h4', 'h5', 'h6'] } },
  decorators: [(Story) => <div style={{ maxWidth: 720 }}><Story /></div>],
  parameters: { viewport: { options: { small: { name: 'Small 600', styles: { width: '600px', height: '800px' } }, desktop: { name: 'Desktop 1024', styles: { width: '1024px', height: '768px' } } } } },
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

const poster = {
  src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='300'><rect width='200' height='300' fill='%23527a63'/><circle cx='100' cy='150' r='90' fill='%23d9e6dd'/></svg>",
  alt: 'Tall event poster',
};
export const WholeImage = {
  args: { image: poster, mediaFit: 'contain' },
  decorators: within(320),
  play: async ({ canvas }) => { await expect(getComputedStyle(canvas.getByRole('img')).objectFit).toBe('contain'); },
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
// A container gets no width from its content, so it needs the fallback width here.
export const ContainerInFlexRow = {
  render: (args) => <div style={{ display: 'flex' }}>{inContainer(args)}</div>,
  args: { image, layout: 'horizontal' },
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvas }) => { await expect(box(canvas.getByRole('article')).width).toBe(448); },
};
