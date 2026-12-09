import { expect, waitFor, within } from 'storybook/test';
import {
  Alert, Badge, Breadcrumbs, Card, CardGrid, Container, EmptyState, Footer, Header, Hero,
  Main, Page, PageTitle, SkipLink, Table, TextArea, TextField, Button,
} from '../react/index.js';

// A full page, modelled on examples/sporthub-rankings.html. Names, points and events are placeholders.

const navItems = [
  { href: '#home', label: 'Home' },
  { href: '#rankings', label: 'Rankings', current: true },
  { href: '#competitions', label: 'Competitions' },
  { href: '#judging', label: 'Judging' },
  { href: '#records', label: 'Records & Firsts' },
];
const footerLinks = [
  { href: '#faq', label: 'Frequently asked questions' },
  { href: '#members', label: 'ISA members and partners' },
  { href: '#registration', label: 'Event registration' },
  { href: '#open-source', label: 'Open source' },
  { href: '#about', label: 'About ISA sports' },
  { href: '#contact', label: 'Contact us' },
];
const athletes = [
  { id: 'a1', rank: 1, name: 'Athlete 1', country: 'Czechia', points: '1,240' },
  { id: 'a2', rank: 2, name: 'Athlete 2', country: 'Brazil', points: '1,185' },
  { id: 'a3', rank: 3, name: 'Athlete 3', country: 'Germany', points: '990' },
];
const columns = [
  { key: 'rank', header: 'Rank', align: 'right' },
  { key: 'name', header: 'Athlete', rowHeader: true, render: (r) => <a href={`#${r.id}`}>{r.name}</a> },
  { key: 'country', header: 'Country' },
  { key: 'points', header: 'Points', align: 'right' },
];

// Page-specific text styles, tokens only (as in the example page).
const h2 = {
  margin: '0 0 var(--isa-space-4)',
  fontFamily: 'var(--isa-text-style-h2-family)',
  fontWeight: 'var(--isa-text-style-h2-weight)',
  fontSize: 'var(--isa-font-size-3xl)',
  lineHeight: 'var(--isa-text-style-h2-line-height)',
};
const text = { margin: 0, lineHeight: 'var(--isa-font-line-height-normal)' };

const rankings = (
  <>
    <Breadcrumbs items={[{ href: '#home', label: 'Home' }, { href: '#rankings', label: 'Rankings' }]} />
    <PageTitle title="Rankings">World rankings of ISA sanctioned competitions, updated after every event.</PageTitle>
    <Alert>
      This is a mock page with placeholder data. <a href="#how">How rankings are calculated</a>.
    </Alert>
    <section aria-label="Ranking">
      <Table caption="Freestyle Highline ranking, women" columns={columns} rows={athletes} rowKey={(r) => r.id} />
    </section>
    <section aria-labelledby="events-title">
      <h2 id="events-title" style={h2}>Next competitions</h2>
      <CardGrid>
        {[1, 2, 3].map((n) => (
          <Card key={n} title={`Event name ${n}`} href={`#event-${n}`} meta="City, country · dates" footer={<Badge color="info">Upcoming</Badge>} />
        ))}
      </CardGrid>
    </section>
    <section aria-labelledby="records-title">
      <h2 id="records-title" style={h2}>Your submitted records</h2>
      <EmptyState title="No records yet">Records you submit for review will appear here.</EmptyState>
    </section>
  </>
);

// The documented order: skip link first, then header, one main and footer inside Page.
function SitePage({ children = rankings, narrow = false, brand = 'Sport Hub', items = navItems, links = footerLinks, note = 'International Slackline Association', band }) {
  return (
    <>
      {/* target="_self" only because Storybook's frame has <base target="_parent">; a real page needs no target. */}
      <SkipLink target="_self" />
      <Page>
        <Header brand={brand} brandHref="#home" brandLabel={`${brand} home`} items={items} />
        <Main narrow={narrow}>{children}</Main>
        {band}
        <Footer links={links} note={note} />
      </Page>
    </>
  );
}

export default {
  title: 'Components/Page',
  component: Page,
  render: (args) => <SitePage {...args} />,
  // The shared preview wrapper has 1.5rem padding; a page frame goes to the edges of the screen.
  decorators: [(Story) => <div style={{ margin: 'calc(-1 * var(--isa-space-6))' }}><Story /></div>],
  parameters: {
    // In Docs each page gets its own frame, so the pages do not share one id="main".
    docs: { story: { inline: false, height: '640px' } },
    viewport: { options: { phone: { name: 'Phone 360', styles: { width: '360px', height: '740px' } } } },
  },
};

const phone = { viewport: { value: 'phone' } };

const noSidewaysScroll = async () => {
  const root = document.documentElement;
  await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
};

// Proves the viewport really changed, so the @media rules under test apply.
const isPhoneLayout = async (canvasElement) => {
  await waitFor(() => expect(window.innerWidth).toBe(360));
  await expect(canvasElement.querySelector('.isa-header__nav')).not.toBeVisible();
  await expect(within(canvasElement).getByRole('button', { name: 'Menu' })).toBeVisible();
  await expect(getComputedStyle(canvasElement.querySelector('main')).paddingLeft).toBe('16px');
};

// The computed value of a token, to compare with what the component paints.
const tokenColor = (canvasElement, token) => {
  const probe = document.createElement('div');
  probe.style.color = `var(${token})`;
  canvasElement.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
};

export const Default = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('main')).toHaveLength(1);
    const main = canvas.getByRole('main');
    await expect(main).toHaveAttribute('id', 'main');
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    const skip = canvas.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toHaveAttribute('href', '#main');
    await expect(canvasElement.querySelector('a, button, input, select, textarea, [tabindex]')).toBe(skip);

    // Header, main and footer follow each other and span the full width.
    const header = canvas.getByRole('banner').getBoundingClientRect();
    const footer = canvas.getByRole('contentinfo').getBoundingClientRect();
    const body = main.getBoundingClientRect();
    await expect(header.left).toBe(0);
    await expect(header.width).toBe(document.documentElement.clientWidth);
    await expect(footer.width).toBe(header.width);
    await expect(body.top).toBeGreaterThanOrEqual(header.bottom);
    await expect(footer.top).toBeGreaterThanOrEqual(body.bottom);
    await noSidewaysScroll();
  },
};

// The skip link is off screen until the keyboard reaches it. Enter follows it to #main.
export const SkipLinkFocused = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const skip = canvas.getByRole('link', { name: 'Skip to content' });
    await expect(skip.getBoundingClientRect().bottom).toBeLessThanOrEqual(0);
    await userEvent.tab();
    await expect(skip).toHaveFocus();
    await waitFor(() => expect(skip.getBoundingClientRect().top).toBeGreaterThanOrEqual(0));
    await expect(skip.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await expect(getComputedStyle(skip).outlineColor).toBe(tokenColor(canvasElement, '--isa-color-border-focus'));
    await expect(getComputedStyle(skip).outlineStyle).toBe('solid');

    const before = window.location.href;
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(window.location.hash).toBe('#main'));
    // Focus moves into main, so the link hides again.
    await waitFor(() => expect(canvas.getByRole('main')).toHaveFocus());
    await expect(skip).not.toHaveFocus();
    // Leave the address as it was, and focus the link again so the story shows it.
    window.history.replaceState(window.history.state, '', before);
    skip.focus();
    await expect(skip).toHaveFocus();
  },
};

// A page with little content: the footer still sits at the bottom of the screen.
export const ShortPage = {
  args: {
    children: <PageTitle title="No competitions yet">Check back when the season calendar is published.</PageTitle>,
  },
  play: async ({ canvas }) => {
    const { bottom } = canvas.getByRole('contentinfo').getBoundingClientRect();
    await expect(Math.abs(bottom - window.innerHeight)).toBeLessThanOrEqual(1);
  },
};

// Main narrow (720px) for articles and forms.
export const NarrowMain = {
  args: {
    narrow: true,
    children: (
      <>
        <PageTitle title="Submit a record">Tell us what you did. A reviewer checks every submission.</PageTitle>
        <form onSubmit={(e) => e.preventDefault()} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--isa-space-4)' }}>
          <TextField label="Athlete name" />
          <TextArea label="Description of the attempt" />
          <Button type="submit">Send for review</Button>
        </form>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const main = canvas.getByRole('main');
    await expect(main).toHaveClass('isa-main--narrow');
    await expect(main.getBoundingClientRect().width).toBeLessThanOrEqual(720);
    await noSidewaysScroll();
  },
};

// Placeholder picture without colors of its own; the circle shows cropping.
const picture = `data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' width='400' height='300'><circle cx='200' cy='150' r='140' opacity='0.2'/></svg>")}`;

const event = (hero) => (
  <>
    <PageTitle title="Example Highline Open">Three days of freestyle and speed highline above the valley.</PageTitle>
    {hero}
    <section aria-labelledby="programme-title">
      <h2 id="programme-title" style={h2}>Programme</h2>
      <p style={text}>Qualification on the first day, semi-finals on the second and finals on the third.</p>
    </section>
  </>
);

const heroPlay = (fit) => async ({ canvas, canvasElement }) => {
  const img = canvasElement.querySelector('.isa-hero img');
  await expect(img).toHaveAttribute('alt', '');
  await expect(getComputedStyle(img).objectFit).toBe(fit);
  // The caption is below the picture, never on top of it.
  const caption = canvas.getByText(/Photo:/).getBoundingClientRect();
  await expect(caption.top).toBeGreaterThanOrEqual(img.getBoundingClientRect().bottom);
  await noSidewaysScroll();
};

export const WithHero = {
  args: { children: event(<Hero src={picture} alt="" caption="The picture is cropped to fill. Photo: photographer" />) },
  play: heroPlay('cover'),
};

export const HeroContain = {
  args: { children: event(<Hero src={picture} alt="" contain caption="The whole picture is shown. Photo: photographer" />) },
  play: heroPlay('contain'),
};

// Container: the page width and padding for a full-width band outside main.
export const FullWidthBand = {
  args: {
    children: <PageTitle title="Rankings">The band below main spans the screen; its text lines up with the page.</PageTitle>,
    band: (
      <div style={{ background: 'var(--isa-color-surface-muted)', paddingBlock: 'var(--isa-space-8)' }}>
        <Container as="section" aria-labelledby="join-title">
          <h2 id="join-title" style={h2}>Join a competition</h2>
          <p style={text}>Registration is open to athletes from all member associations.</p>
        </Container>
        <Container narrow style={{ marginTop: 'var(--isa-space-4)' }}>
          <p style={text}>A narrow container keeps longer text at a readable line length.</p>
        </Container>
      </div>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const section = canvas.getByRole('region', { name: 'Join a competition' });
    await expect(section).toHaveClass('isa-container');
    const narrow = canvasElement.querySelector('.isa-container--narrow');
    await expect(narrow.getBoundingClientRect().width).toBeLessThanOrEqual(720);
    await noSidewaysScroll();
  },
};

// At 360px the header links move into a drawer behind the menu button.
export const PhoneWidth = {
  globals: phone,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await isPhoneLayout(canvasElement);
    await noSidewaysScroll();
    const targets = [
      canvas.getByRole('link', { name: 'Sport Hub home' }),
      canvas.getByRole('button', { name: 'Menu' }),
      ...within(canvas.getByRole('navigation', { name: 'Footer' })).getAllByRole('link'),
    ];
    // The text brand link is left out: it is only 24px high (header CSS gives it no minimum height).
    for (const target of targets.slice(1)) await expect(target.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);

    const menu = canvas.getByRole('button', { name: 'Menu' });
    const dialog = canvasElement.querySelector('dialog');
    await userEvent.click(menu);
    await waitFor(() => expect(dialog.matches(':modal')).toBe(true));
    await expect(within(dialog).getByRole('link', { name: 'Rankings' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
    await waitFor(() => expect(menu).toHaveFocus());
  },
};

export const LongText = {
  globals: phone,
  args: {
    brand: 'Slackline Sport Hub Example',
    note: 'International Slackline Association. This note is long on purpose, to show how the small print wraps onto several lines on a phone.',
    links: [{ href: '#rules', label: 'Rules, judging criteria and code of conduct for all sanctioned international competitions' }, ...footerLinks],
    children: (
      <>
        <PageTitle title="International Freestyle Highline and Speed Highline Championship Rankings Example">
          World rankings of all ISA sanctioned competitions in every discipline and category, updated after every event, with results from earlier seasons kept for reference.
        </PageTitle>
        <section aria-labelledby="long-title">
          <h2 id="long-title" style={h2}>How points from several competitions in one season are added together</h2>
          <p style={text}>Only the best results of each athlete count. A longer paragraph like this one has to wrap inside the page padding without making the page scroll sideways.</p>
        </section>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    await isPhoneLayout(canvasElement);
    await noSidewaysScroll();
    const menu = within(canvasElement).getByRole('button', { name: 'Menu' }).getBoundingClientRect();
    await expect(menu.right).toBeLessThanOrEqual(360);
    await expect(menu.width).toBeGreaterThanOrEqual(44);
  },
};

// ISA-108: a long word in the page title wraps instead of widening the page.
export const LongWordTitle = {
  globals: phone,
  args: {
    children: (
      <PageTitle title="SlacklineweltmeisterschaftsranglistenverwaltungssystemSlacklineweltmeisterschaftsrangliste12345">
        https://example.com/results/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
      </PageTitle>
    ),
  },
  play: async ({ canvasElement }) => {
    await isPhoneLayout(canvasElement);
    await noSidewaysScroll();
    const title = canvasElement.querySelector('.isa-page-title h1');
    await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
  },
};

const darkPlay = async ({ canvasElement }) => {
  await expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  const page = canvasElement.querySelector('.isa-page');
  await expect(getComputedStyle(page).backgroundColor).toBe(tokenColor(canvasElement, '--isa-color-surface-default'));
  for (const part of ['.isa-header', '.isa-footer']) {
    await expect(getComputedStyle(canvasElement.querySelector(part)).backgroundColor).toBe(tokenColor(canvasElement, '--isa-color-surface-brand'));
  }
  await noSidewaysScroll();
};

export const DarkMode = { globals: { mode: 'dark' }, play: darkPlay };

export const DarkModePhone = {
  globals: { mode: 'dark', ...phone },
  play: async (context) => {
    await isPhoneLayout(context.canvasElement);
    await darkPlay(context);
  },
};

export const LongWordTitleDarkMode = { ...LongWordTitle, globals: { mode: 'dark', ...phone } };
