import { expect, waitFor, within } from 'storybook/test';
import { Avatar } from '../react/index.js';

// A plain gray silhouette drawn inline: no network and no real person. Its colors are picture content, not UI colors.
const photo = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' fill='silver'/><circle cx='60' cy='46' r='24' fill='dimgray'/><path d='M16 120c0-28 20-44 44-44s44 16 44 44z' fill='dimgray'/></svg>";

// Not a valid image, so the browser fires an error without any network request.
const brokenPhoto = 'data:image/png;base64,AAAA';

const sizes = [['small', 32], ['medium', 48], ['large', 80], ['xlarge', 120]];
const longName = 'Maximiliana Alexandra Of The Very Long Example Family';

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--isa-space-4)' };
const named = { display: 'flex', alignItems: 'center', gap: 'var(--isa-space-3)', margin: 0 };

export default {
  title: 'Components/Avatar',
  component: Avatar,
  args: { name: 'Lena Example' },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium', 'large', 'xlarge'] } },
};

// Checks the rendered box of every avatar against the sizes in docs/components/avatar.md.
const expectSizes = async ({ canvasElement }) => {
  const avatars = within(canvasElement).getAllByRole('img').map((el) => el.closest('.isa-avatar'));
  await expect(avatars).toHaveLength(sizes.length);
  for (const [i, [, pixels]] of sizes.entries()) {
    const box = avatars[i].getBoundingClientRect();
    await expect(box.width).toBe(pixels);
    await expect(box.height).toBe(pixels);
  }
};

const allSizes = (args) => (
  <div style={row}>
    {sizes.map(([size]) => <Avatar key={size} {...args} size={size} />)}
  </div>
);

export const InitialsSizes = { render: allSizes, play: expectSizes };
export const ImageSizes = { args: { src: photo }, render: allSizes, play: expectSizes };

export const WithImage = {
  args: { src: photo, size: 'large' },
  play: async ({ canvasElement }) => {
    const img = within(canvasElement).getByRole('img', { name: 'Lena Example' });
    await expect(img.tagName).toBe('IMG');
    await img.decode();
    await expect(img.naturalWidth).toBeGreaterThan(0);
  },
};

// Without a photo: first letter of the first and last word.
export const InitialsFallback = {
  args: { size: 'large' },
  play: async ({ canvasElement }) => {
    const avatar = within(canvasElement).getByRole('img', { name: 'Lena Example' });
    await expect(avatar).toHaveTextContent(/^LE$/);
  },
};
export const OneWordName = {
  args: { name: 'Example', size: 'large' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Example' })).toHaveTextContent(/^E$/);
  },
};

// A photo that fails to load falls back to the initials, with the same accessible name as the no-src case.
export const BrokenImage = {
  args: { src: brokenPhoto, size: 'large' },
  render: (args) => (
    <div style={row}>
      <Avatar {...args} />
      <Avatar {...args} src={undefined} />
      <p style={named}><Avatar {...args} size="small" decorative /> Lena Example</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvasElement.querySelector('img')).toBeNull());
    await expect(canvas.getAllByRole('img', { name: 'Lena Example' })).toHaveLength(2);
    for (const avatar of canvas.getAllByRole('img', { name: 'Lena Example' })) {
      await expect(avatar.tagName).toBe('SPAN');
      await expect(avatar).toHaveTextContent(/^LE$/);
    }
    await expect(canvasElement.querySelector('p .isa-avatar')).toHaveAttribute('aria-hidden', 'true');
  },
};

// Square is for clubs and organizations. The small square has a smaller corner radius.
export const Square = {
  args: { name: 'Example Slackline Club', square: true },
  render: (args) => (
    <div style={row}>
      <Avatar {...args} size="small" />
      <Avatar {...args} />
      <Avatar {...args} size="large" />
      <Avatar {...args} size="large" src={photo} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [small, medium] = within(canvasElement).getAllByRole('img');
    const radius = (el) => parseFloat(getComputedStyle(el).borderTopLeftRadius);
    await expect(radius(medium)).toBeLessThan(medium.offsetWidth / 2);
    await expect(radius(small)).toBeLessThan(radius(medium));
  },
};

// The name is written next to the avatar, so the avatar is hidden from screen readers.
export const DecorativeNextToName = {
  args: { decorative: true, size: 'small' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--isa-space-3)' }}>
      <p style={named}><Avatar {...args} /> Lena Example</p>
      <p style={named}><Avatar {...args} src={photo} /> Lena Example</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('img')).toBeNull();
    const [initialsAvatar, photoAvatar] = canvasElement.querySelectorAll('.isa-avatar');
    await expect(initialsAvatar).toHaveAttribute('aria-hidden', 'true');
    await expect(photoAvatar.querySelector('img')).toHaveAttribute('alt', '');
  },
};

// A long name still gives two initials, and the avatar keeps its size beside wrapping text.
export const LongName = {
  args: { name: longName },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--isa-space-4)', maxWidth: 312 }}>
      <Avatar {...args} size="large" />
      <p style={named}><Avatar {...args} size="small" decorative /> {args.name}</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: longName })).toHaveTextContent(/^MF$/);
    const beside = canvasElement.querySelector('p .isa-avatar');
    await expect(beside.getBoundingClientRect().width).toBe(32);
  },
};

// Initials are whole characters: "ß" uppercases to "SS" but gives one letter, and a character outside the BMP is not cut in half.
export const UnicodeNames = {
  render: () => (
    <div style={row}>
      <Avatar name="ßen Öz" size="large" />
      <Avatar name="𠮷田 太郎" size="large" />
      <Avatar name="😀 Lena" size="large" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'ßen Öz' })).toHaveTextContent(/^SÖ$/);
    await expect(canvas.getByRole('img', { name: '𠮷田 太郎' })).toHaveTextContent(/^𠮷太$/u);
    await expect(canvas.getByRole('img', { name: '😀 Lena' })).toHaveTextContent(/^😀L$/u);
  },
};

export const DarkMode = {
  globals: { mode: 'dark' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--isa-space-4)' }}>
      {allSizes(args)}
      {allSizes({ ...args, src: photo })}
      <div style={row}>
        <Avatar name="Example Slackline Club" square size="large" />
        <p style={named}><Avatar name="Lena Example" size="small" decorative /> Lena Example</p>
      </div>
    </div>
  ),
};
