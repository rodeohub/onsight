import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Pagination } from '../react/index.js';

// The component is controlled: the project keeps the page.
function Controlled({ page: initial, onPageChange, ...args }) {
  const [page, setPage] = useState(initial);
  return <Pagination {...args} page={page} onPageChange={(next) => { setPage(next); onPageChange(next); }} />;
}

// getHref turns the controls into links. Placeholder URLs.
const getHref = (page) => `#page-${page}`;

export default {
  title: 'Components/Pagination',
  component: Pagination,
  args: { page: 1, pageCount: 10, onPageChange: fn() },
  render: (args) => <Controlled key={`${args.page}-${args.pageCount}`} {...args} />,
  parameters: {
    viewport: { options: { phone: { name: 'Phone 360', styles: { width: '360px', height: '740px' } } } },
  },
};

const previous = (canvas) => canvas.getByRole('button', { name: 'Previous page' });
const next = (canvas) => canvas.getByRole('button', { name: 'Next page' });
const pageButton = (canvas, n) => canvas.getByRole('button', { name: `Page ${n}` });

// The page numbers on screen, in order, with "…" for each gap.
const shown = (canvas) =>
  canvas.getAllByRole('listitem').slice(1, -1).map((li) => li.textContent);

export const FirstPage = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Pagination' })).toBeVisible();
    await expect(previous(canvas)).toBeDisabled();
    await expect(next(canvas)).toBeEnabled();
    await expect(pageButton(canvas, 1)).toHaveAttribute('aria-current', 'page');
    await expect(shown(canvas)).toEqual(['1', '2', '…', '10']);
  },
};

export const MiddlePage = {
  args: { page: 5 },
  play: async ({ canvas }) => {
    await expect(previous(canvas)).toBeEnabled();
    await expect(next(canvas)).toBeEnabled();
    await expect(pageButton(canvas, 5)).toHaveAttribute('aria-current', 'page');
    await expect(shown(canvas)).toEqual(['1', '…', '4', '5', '6', '…', '10']);
  },
};

export const LastPage = {
  args: { page: 10 },
  play: async ({ canvas }) => {
    await expect(previous(canvas)).toBeEnabled();
    await expect(next(canvas)).toBeDisabled();
    await expect(pageButton(canvas, 10)).toHaveAttribute('aria-current', 'page');
    await expect(shown(canvas)).toEqual(['1', '…', '9', '10']);
  },
};

export const FewPages = {
  args: { page: 2, pageCount: 3 },
  play: async ({ canvas }) => {
    await expect(shown(canvas)).toEqual(['1', '2', '3']);
  },
};

// With one page or none it still shows page 1, with both directions disabled.
async function expectSinglePage({ canvas }) {
  await expect(shown(canvas)).toEqual(['1']);
  await expect(pageButton(canvas, 1)).toHaveAttribute('aria-current', 'page');
  await expect(previous(canvas)).toBeDisabled();
  await expect(next(canvas)).toBeDisabled();
}
export const OnePage = { args: { pageCount: 1 }, play: expectSinglePage };
export const NoPages = { args: { pageCount: 0 }, play: expectSinglePage };

// siblings sets how many pages show on each side of the current one.
export const TwoSiblings = {
  args: { page: 10, pageCount: 20, siblings: 2 },
  play: async ({ canvas }) => {
    await expect(shown(canvas)).toEqual(['1', '…', '8', '9', '10', '11', '12', '…', '20']);
  },
};

// Under 40rem the words "Previous" and "Next" are hidden; the names stay. The row may wrap.
export const ManyPagesOnPhone = {
  args: { page: 120, pageCount: 240 },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    await expect(window.innerWidth).toBe(360);
    for (const word of ['Previous', 'Next']) await expect(canvas.getByText(word)).not.toBeVisible();
    await expect(previous(canvas)).toBeVisible();
    await expect(next(canvas)).toBeVisible();
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    for (const control of canvas.getAllByRole('button')) {
      const { width, height } = control.getBoundingClientRect();
      await expect(width).toBeGreaterThanOrEqual(44);
      await expect(height).toBeGreaterThanOrEqual(44);
    }
  },
};

// Translated texts that are longer than the English ones.
export const LongText = {
  args: {
    page: 5,
    labels: {
      nav: 'Seitennavigation',
      previous: 'Vorherige Ergebnisseite',
      next: 'Nächste Ergebnisseite',
      previousPage: 'Vorherige Ergebnisseite',
      nextPage: 'Nächste Ergebnisseite',
      page: (n) => `Seite ${n}`,
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Seitennavigation' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Seite 5' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('button', { name: 'Nächste Ergebnisseite' })).toBeEnabled();
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

// Button mode: Next, Previous and the numbers move the page and call onPageChange.
export const ButtonMode = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(next(canvas));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(2);
    await expect(pageButton(canvas, 2)).toHaveAttribute('aria-current', 'page');
    await expect(previous(canvas)).toBeEnabled();

    await userEvent.click(pageButton(canvas, 10));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(10);
    await expect(pageButton(canvas, 10)).toHaveAttribute('aria-current', 'page');
    await expect(next(canvas)).toBeDisabled();
    await expect(shown(canvas)).toEqual(['1', '…', '9', '10']);

    await userEvent.click(previous(canvas));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(9);
    await expect(pageButton(canvas, 9)).toHaveAttribute('aria-current', 'page');
    await expect(next(canvas)).toBeEnabled();
    await expect(args.onPageChange).toHaveBeenCalledTimes(3);
  },
};

// Link mode: each page has its own URL. The direction that leads nowhere is a disabled link without a URL.
async function expectDisabledLink(canvas, name) {
  const link = canvas.getByRole('link', { name });
  await expect(link).toHaveAttribute('aria-disabled', 'true');
  await expect(link).not.toHaveAttribute('href');
}
async function expectFirstPageLinks({ canvas }) {
  await expect(canvas.queryByRole('button')).toBeNull();
  await expectDisabledLink(canvas, 'Previous page');
  await expect(canvas.getByRole('link', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  await expect(canvas.getByRole('link', { name: 'Page 2' })).toHaveAttribute('href', '#page-2');
  await expect(canvas.getByRole('link', { name: 'Next page' })).toHaveAttribute('href', '#page-2');
}
const asLinks = (args) => <Pagination {...args} />;
export const LinkMode = { args: { getHref, onPageChange: undefined }, render: asLinks, play: expectFirstPageLinks };
export const LinkModeOnPhone = {
  ...LinkMode,
  globals: { viewport: { value: 'phone' } },
  play: async (context) => {
    await expect(window.innerWidth).toBe(360);
    await expectFirstPageLinks(context);
  },
};

export const LinkModeLastPage = {
  ...LinkMode,
  args: { ...LinkMode.args, page: 10 },
  play: async ({ canvas }) => {
    await expectDisabledLink(canvas, 'Next page');
    await expect(canvas.getByRole('link', { name: 'Previous page' })).toHaveAttribute('href', '#page-9');
    await expect(canvas.getByRole('link', { name: 'Page 10' })).toHaveAttribute('aria-current', 'page');
  },
};

export const DarkMode = {
  args: { page: 5 },
  globals: { mode: 'dark' },
  play: async ({ canvas }) => {
    await expect(document.documentElement.dataset.theme).toBe('dark');
    await expect(pageButton(canvas, 5)).toHaveAttribute('aria-current', 'page');
  },
};
