import { expect, within } from 'storybook/test';
import { Button, Spinner } from '../react/index.js';

// Spinner has no disabled state: it is either shown or not.

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--isa-space-4)' };

export default {
  title: 'Components/Spinner',
  component: Spinner,
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium', 'large'] } },
};

export const Default = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent('Loading');
  },
};

export const Sizes = {
  render: (args) => (
    <div style={row}>
      <Spinner {...args} size="small" />
      <Spinner {...args} />
      <Spinner {...args} size="large" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    // offsetWidth ignores the rotation; the bounding box of a turning ring would not.
    const sizes = within(canvasElement).getAllByRole('status').map((el) => [el.offsetWidth, el.offsetHeight]);
    await expect(sizes).toEqual([[16, 16], [24, 24], [40, 40]]);
  },
};

// Say what is loading. The label is for screen readers only.
export const CustomLabel = {
  args: { label: 'Loading rankings' },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status');
    await expect(status).toHaveTextContent('Loading rankings');
    await expect(status.querySelector('.isa-visually-hidden')).not.toBeNull();
  },
};

// The isa-loading block from docs/components/spinner.md. It is plain markup: the block is the status,
// so the ring inside is hidden from screen readers.
const loading = (text) => (
  <div className="isa-loading" role="status">
    <span className="isa-spinner" aria-hidden="true" /> {text}
  </div>
);

export const WithVisibleText = {
  render: () => loading('Loading rankings…'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('status')).toHaveLength(1);
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading rankings…');
  },
};

// A long screen reader label, and long visible text that has to wrap on a phone.
const longLabel = 'Loading the freestyle highline world ranking for all categories and seasons';
const longVisibleText = `${longLabel}, this can take a while on a slow connection…`;
export const LongText = {
  render: () => (
    <>
      <Spinner label={longLabel} />
      {loading(longVisibleText)}
    </>
  ),
  decorators: [(Story) => <div style={{ maxWidth: 312 }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const [spinner, block] = within(canvasElement).getAllByRole('status');
    await expect(spinner).toHaveTextContent(longLabel);
    // The hidden label does not wrap, so make sure it cannot widen the page.
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
    await expect(block.scrollWidth).toBeLessThanOrEqual(block.clientWidth);
    // The ring keeps its size next to wrapping text.
    await expect(block.querySelector('.isa-spinner').offsetWidth).toBe(24);
  },
};

// inherit follows the text color. Each surface and text role here is a pair in tokens/contrast-pairs.json.
const surfaces = [
  { label: 'Brand surface', surface: 'brand', background: 'var(--isa-color-surface-brand)', color: 'var(--isa-color-text-inverse)' },
  { label: 'Inverse surface', surface: 'inverse', background: 'var(--isa-color-surface-inverse)', color: 'var(--isa-color-text-inverse)' },
];
const onSurfaces = () => (
  <div style={{ display: 'grid', gap: 'var(--isa-space-3)' }}>
    {surfaces.map(({ label, surface, background, color }) => (
      <div key={surface} data-isa-surface={surface} style={{ ...row, padding: 'var(--isa-space-4)', background, color }}>
        <Spinner inherit label={`Loading, ${label.toLowerCase()}`} />
        <span>{label}</span>
      </div>
    ))}
  </div>
);
const expectInherited = async ({ canvasElement }) => {
  for (const spinner of within(canvasElement).getAllByRole('status')) {
    const style = getComputedStyle(spinner);
    const text = getComputedStyle(spinner.parentElement).color;
    await expect(style.borderTopColor).toBe(text);
    await expect(style.borderRightColor).toBe(text);
  }
};

export const InheritOnColoredSurface = { render: onSurfaces, play: expectInherited };

// A working button uses Button's loading prop, not this component.
export const InsideButton = {
  render: () => <Button loading>Saving…</Button>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Saving…' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    button.focus();
    await expect(button).toHaveFocus();
    button.blur();
    await expect(canvas.queryByRole('status')).toBeNull();
    await expect(getComputedStyle(button, '::before').animationName).toBe('isa-spin');
  },
};

// Turn on "reduce motion" in your system or browser to see this. A story cannot force the setting,
// so the check below follows whatever the browser reports: 3s when reduced, 0.8s otherwise.
export const ReducedMotion = {
  render: () => (
    <div style={row}>
      <Spinner size="large" label="Loading rankings" />
      <Button loading>Saving…</Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spinner = within(canvasElement).getByRole('status');
    await expect(getComputedStyle(spinner).animationName).toBe('isa-spin');
    await expect(getComputedStyle(spinner).animationDuration).toBe(reduced ? '3s' : '0.8s');
  },
};

export const DarkMode = {
  globals: { mode: 'dark' },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--isa-space-4)' }}>
      <div style={row}>
        <Spinner size="small" />
        <Spinner />
        <Spinner size="large" />
        <Button loading>Saving…</Button>
      </div>
      {loading('Loading rankings…')}
      {onSurfaces()}
    </div>
  ),
};
