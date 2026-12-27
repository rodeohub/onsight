// Renders the React components to HTML and checks the output. Needs react and react-dom:
//   npm install --no-save react react-dom && node scripts/test-react.mjs
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { initials } from '../react/Avatar.js';
import { Button, Badge, Alert, TextField, TextArea, SelectField, FileField, Checkbox, Radio, Fieldset, Tabs, Dialog, Card, CardGrid, Table, Spinner, Tooltip, Drawer, Avatar, Header, Nav, Footer, SkipLink, Pagination, Breadcrumbs, EmptyState, ToastProvider, useToast, Autocomplete, MultiSelectField, MenuSelectField, Filters, Page, Main, PageTitle, Hero, ThemeToggle, pageList } from '../react/index.js';

const eq = (el, html) => assert.equal(render(el), html);

eq(h(Button, null, 'Save'), '<button class="isa-button" type="button">Save</button>');
eq(h(Button, { variant: 'danger', size: 'small', type: 'submit' }, 'Delete'), '<button class="isa-button isa-button--danger isa-button--small" type="submit">Delete</button>');
eq(h(Button, { href: '/events', variant: 'secondary' }, 'Events'), '<a href="/events" class="isa-button isa-button--secondary">Events</a>');
eq(h(Button, { disabled: true }, 'Save'), '<button class="isa-button" type="button" disabled="">Save</button>');
eq(h(Button, { loading: true }, 'Saving…'), '<button class="isa-button" type="button" aria-busy="true" aria-disabled="true">Saving…</button>');
eq(h(Button, { href: '/x', disabled: true }, 'Go'), '<a class="isa-button" aria-disabled="true">Go</a>');
eq(h(Button, { iconOnly: true, variant: 'ghost', 'aria-label': 'Close' }, 'x'), '<button aria-label="Close" class="isa-button isa-button--ghost isa-button--icon" type="button">x</button>');
const Link = ({ to, ...p }) => h('a', { href: to, ...p });
eq(h(Button, { as: Link, to: '/home', fullWidth: true }, 'Home'), '<a href="/home" class="isa-button isa-button--full">Home</a>');

eq(h(Badge, null, 'Youth'), '<span class="isa-badge">Youth</span>');
eq(h(Badge, { color: 'violet', variant: 'outline' }, 'Rigging'), '<span class="isa-badge isa-badge--violet isa-badge--outline">Rigging</span>');
eq(h(Badge, { color: 'danger', className: 'x' }, 'Cancelled'), '<span class="isa-badge isa-badge--danger x">Cancelled</span>');

const has = (el, ...parts) => { const out = render(el); for (const p of parts) assert.ok(out.includes(p), `missing ${p} in ${out}`); };
const lacks = (el, part) => assert.ok(!render(el).includes(part));

has(h(Alert, null, 'Hi'), '<div role="status" class="isa-alert"><svg aria-hidden="true"', '<div class="isa-alert__body">Hi</div>');
has(h(Alert, { variant: 'danger', title: 'Failed' }, 'Try again'), 'role="alert"', 'isa-alert isa-alert--danger', '<strong class="isa-alert__title">Failed</strong>Try again');
lacks(h(Alert, { icon: false }, 'Hi'), '<svg');

has(h(TextField, { label: 'Email', id: 'e', type: 'email' }), '<div class="isa-field"><label class="isa-label" for="e">Email</label><input id="e" type="email" class="isa-input"/></div>');
has(h(TextField, { label: 'Email', id: 'e', help: 'We reply here', error: 'Enter an email' }),
  '<p class="isa-help" id="e-help">We reply here</p>', 'aria-describedby="e-help e-error"', 'aria-invalid="true"', '<p class="isa-error" id="e-error"><svg');
has(h(TextField, { label: 'Website', id: 'w', optional: true }), '<span class="isa-label__optional"> (optional)</span>');
has(h(TextArea, { label: 'Notes', id: 'n' }), '<textarea id="n" rows="3" class="isa-input"></textarea>');
has(h(FileField, { label: 'Poster', id: 'p', accept: 'image/*', help: 'JPG or PNG' }), '<label class="isa-label" for="p">Poster</label>', '<input accept="image/*" id="p" aria-describedby="p-help" type="file" class="isa-input"/>');
lacks(h(FileField, { label: 'Poster', type: 'text' }), 'type="text"');
has(h(SelectField, { label: 'Country', id: 'c' }, h('option', null, 'CH')), '<span class="isa-select"><select id="c"><option>CH</option></select></span>');
has(h(SelectField, { label: 'Rows per page', id: 'r', inline: true }, h('option', null, '10')), '<div class="isa-field isa-field--inline">');
lacks(h(SelectField, { label: 'Rows per page', inline: true }), 'inline=');
eq(h(Checkbox, { label: 'Agree', name: 'a' }), '<label class="isa-check"><input type="checkbox" name="a"/><span>Agree</span></label>');
eq(h(Radio, { name: 'g', value: 'w' }, 'Women'), '<label class="isa-check"><input type="radio" name="g" value="w"/><span>Women</span></label>');
has(h(Checkbox, { label: 'Agree', id: 'a', error: 'Accept the terms', 'aria-describedby': 'terms' }),
  '<label class="isa-check"><input',
  'aria-describedby="terms a-error"', 'aria-invalid="true"', '</label><p class="isa-error" id="a-error"><svg', 'Accept the terms</p>');
lacks(h(Radio, { name: 'g', label: 'Women', error: 'Choose one' }), 'Choose one');
lacks(h(Radio, { name: 'g', label: 'Women', error: 'Choose one' }), 'error=');
has(h(Fieldset, { legend: 'Category', id: 'f', error: 'Choose one' }), '<fieldset id="f" class="isa-fieldset" aria-describedby="f-error"><legend class="isa-label">Category</legend>', 'id="f-error"');
// Tooltip beside the label: the button sits outside the <label>, is named after the label, and the hint is not on the input.
has(h(SelectField, { label: 'Contest size', id: 's', tooltip: 'Sets the points' }, h('option', null, 'S')),
  '<div class="isa-label-row"><label class="isa-label" for="s">Contest size</label><span class="isa-tooltip">', 'aria-label="About Contest size"', 'role="tooltip"');
lacks(h(SelectField, { label: 'Contest size', id: 's', tooltip: 'Sets the points' }), 'tooltip=');
lacks(h(TextField, { label: 'Size', tooltip: 'Hint', tooltipLabel: 'About size' }), 'tooltiplabel=');
has(h(TextField, { label: h('b', null, 'Size'), id: 's', tooltip: 'Hint', tooltipLabel: 'About size' }), 'aria-label="About size"');
lacks(h(TextField, { label: 'Email', id: 'e' }), 'isa-label-row');
has(h(Fieldset, { legend: 'Format', id: 'g', tooltip: 'Open or invitational' }),
  '<fieldset id="g" class="isa-fieldset" aria-labelledby="g-legend"><legend class="isa-label isa-label-row"><span id="g-legend">Format</span>', 'aria-label="About Format"');
lacks(h(Fieldset, { legend: 'Category', id: 'f' }), 'aria-labelledby');
const auto = render(h(TextField, { label: 'Auto' }));
assert.equal(auto.match(/for="([^"]+)"/)[1], auto.match(/<input id="([^"]+)"/)[1]);

const tabs = render(h(Tabs, { 'aria-label': 'Sections', tabs: [{ id: 'a', label: 'A', content: 'Panel A' }, { id: 'b', label: 'B', content: 'Panel B' }, { id: 'c', label: 'C', disabled: true }] }));
for (const part of ['role="tablist"', 'class="isa-tabs"', 'aria-label="Sections"', 'aria-selected="true"', 'tabindex="-1"', 'role="tabpanel"', 'hidden=""', 'Panel B', 'disabled=""']) assert.ok(tabs.includes(part), `Tabs: missing ${part}`);
assert.equal((tabs.match(/aria-selected="true"/g) || []).length, 1);
has(h(Tabs, { 'aria-label': 'Cat', variant: 'pill', size: 'large', value: 'm', tabs: [{ id: 'w', label: 'Women' }, { id: 'm', label: 'Men' }] }), 'class="isa-tabs isa-tabs--pill isa-tabs--large"');
lacks(h(Tabs, { 'aria-label': 'Cat', tabs: [{ id: 'w', label: 'Women' }] }), 'tabpanel');
// defaultValue on a disabled or unknown tab falls back to the first enabled tab, which stays reachable by keyboard (ISA-116).
for (const defaultValue of ['a', 'zzz']) {
  const out = render(h(Tabs, { 'aria-label': 'Cat', defaultValue, tabs: [{ id: 'a', label: 'A', disabled: true }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }] }));
  assert.equal((out.match(/tabindex="0"/g) || []).length, 1, `Tabs: one tab in the Tab order for defaultValue ${defaultValue}`);
  assert.ok(/aria-selected="true"[^>]*tabindex="0"[^>]*>B</.test(out) || /tabindex="0"[^>]*aria-selected="true"[^>]*>B</.test(out), `Tabs: B selected for defaultValue ${defaultValue}: ${out}`);
}

eq(h(Dialog, { open: false, onClose() {}, title: 'Edit' }, 'Body'), render(h('dialog', { className: 'isa-dialog', 'aria-labelledby': render(h(Dialog, { open: false, onClose() {}, title: 'Edit' })).match(/aria-labelledby="([^"]+)"/)[1] })));
has(h(Dialog, { open: true, onClose() {}, title: 'Edit profile', actions: h(Button, null, 'Save') }, 'Body'),
  '<h2 class="isa-dialog__title"', 'Edit profile</h2>', 'aria-label="Close"', '<div class="isa-dialog__body">Body</div>', '<div class="isa-dialog__footer"><button class="isa-button" type="button">Save</button></div>');

has(h(Card, { title: 'Open', href: '/e/1', meta: 'Bern', image: { src: '/a.jpg', alt: 'Highliner' }, footer: h(Badge, null, 'New') }, h('p', null, 'Text')),
  '<article class="isa-card">', '<div class="isa-card__media"><img loading="lazy" src="/a.jpg" alt="Highliner"/></div>', '<h3 class="isa-card__title"><a class="isa-card__link" href="/e/1">Open</a></h3>', '<p class="isa-card__meta">Bern</p>', '<p>Text</p>', '<div class="isa-card__footer">');
has(h(Card, { title: 'Plain', layout: 'horizontal', elevated: true, titleAs: 'h2' }), 'class="isa-card isa-card--horizontal isa-card--elevated"', '<h2 class="isa-card__title">Plain</h2>');
lacks(h(Card, { title: 'Plain' }), 'isa-card__media');
has(h(Card, { title: 'A', media: 'M', mediaFit: 'cover' }), '<div class="isa-card__media">M</div>');
has(h(Card, { title: 'A', media: 'M', mediaFit: 'natural' }), '<div class="isa-card__media isa-card__media--natural">M</div>');
has(h(Card, { title: 'A', href: '/a', size: 'small', selected: true }), 'class="isa-card isa-card--small"', 'aria-current="true"');
lacks(h(Card, { title: 'A', href: '/a' }), 'aria-current');
has(h(CardGrid, { size: 'small' }, h(Card, { title: 'A' })), '<ul class="isa-card-grid isa-card-grid--small">');
eq(h(CardGrid, null, h(Card, { title: 'A' }), h(Card, { title: 'B' })), '<ul class="isa-card-grid"><li><article class="isa-card"><div class="isa-card__body"><h3 class="isa-card__title">A</h3></div></article></li><li><article class="isa-card"><div class="isa-card__body"><h3 class="isa-card__title">B</h3></div></article></li></ul>');

const table = render(h(Table, { caption: 'Ranking', sort: { key: 'rank', direction: 'ascending' }, columns: [{ key: 'rank', header: 'Rank', align: 'right', sortable: true }, { key: 'name', header: 'Athlete', rowHeader: true }, { key: 'pts', header: 'Points', align: 'right', sortable: true, render: (r) => r.pts * 2 }], rows: [{ rank: 1, name: 'A', pts: 5 }] }));
for (const part of ['class="isa-table-wrap" role="region" tabindex="0"', '<caption', 'Ranking</caption>', '<th scope="col" class="isa-table__num" aria-sort="ascending"><button type="button" class="isa-table__sort">Rank<svg', 'aria-sort="none"', '<th scope="row">A</th>', '<td class="isa-table__num">10</td>']) assert.ok(table.includes(part), `Table: missing ${part} in ${table}`);
{
  const out = render(h(Table, { caption: 'Events', columns: [{ key: 'n', header: 'Name' }], rows: [{ n: 'A' }, { n: 'B' }], rowClassName: (r, i) => (i === 0 ? 'same-event' : undefined) }));
  assert.ok(out.includes('<tr class="same-event"><td>A</td></tr><tr><td>B</td></tr>'), `Table rowClassName: ${out}`);
}
has(h(Table, { caption: 'W', columns: [{ key: 'n', header: 'Name', width: '12rem' }, { key: 'p', header: 'Points' }], rows: [] }), '<th scope="col" style="width:12rem">Name</th><th scope="col">Points</th>');
has(h(Table, { caption: 'X', captionHidden: true, compact: true, stickyFirst: true, columns: [], rows: [] }), 'class="isa-table isa-table--compact isa-table--sticky-first"', 'class="isa-visually-hidden"');

eq(h(Spinner, null), '<span role="status" class="isa-spinner"><span class="isa-visually-hidden">Loading</span></span>');
eq(h(Spinner, { size: 'large', inherit: true, label: 'Saving' }), '<span role="status" class="isa-spinner isa-spinner--large isa-spinner--inherit"><span class="isa-visually-hidden">Saving</span></span>');

const tip = render(h(Tooltip, { content: 'Help', placement: 'bottom', align: 'start' }));
for (const part of ['class="isa-tooltip isa-tooltip--bottom isa-tooltip--start"', 'aria-label="More information"', 'role="tooltip"', '>Help</span>']) assert.ok(tip.includes(part), `Tooltip: missing ${part}`);
assert.equal(tip.match(/aria-describedby="([^"]+)"/)[1], tip.match(/role="tooltip" id="([^"]+)"/)[1]);
has(h(Tooltip, { content: 'Downloads CSV' }, h(Button, { variant: 'neutral' }, 'Export')), '<button aria-describedby="', 'class="isa-button isa-button--neutral" type="button">Export</button>');

has(h(Drawer, { open: true, onClose() {}, title: 'Menu', side: 'start' }, 'Body'), '<dialog class="isa-drawer isa-drawer--start"', '<h2 class="isa-drawer__title"', 'Menu</h2>', 'aria-label="Close"', '<div class="isa-drawer__body">Body</div>');
lacks(h(Drawer, { open: false, onClose() {}, title: 'Menu' }, 'Body'), 'Body');

assert.equal(initials('Lena Maria Example'), 'LE'); assert.equal(initials('lena'), 'L'); assert.equal(initials(''), '');
assert.equal(initials('ßen Öz'), 'SÖ'); assert.equal(initials('ß'), 'S'); assert.equal(initials('Juan de la Cruz'), 'JC');
assert.equal(initials('𠮷田 太郎'), '𠮷太'); assert.equal(initials('😀 Lena'), '😀L'); assert.equal(initials('  '), '');
eq(h(Avatar, { name: 'Lena Example' }), '<span class="isa-avatar" role="img" aria-label="Lena Example">LE</span>');
eq(h(Avatar, { name: 'Lena Example', src: '/l.jpg', size: 'large', square: true }), '<span class="isa-avatar isa-avatar--large isa-avatar--square"><img loading="lazy" src="/l.jpg" alt="Lena Example"/></span>');
eq(h(Avatar, { name: 'Lena Example', src: '/l.jpg', imgProps: { onError() {}, ref() {}, className: 'p' } }), '<span class="isa-avatar"><img loading="lazy" class="p" src="/l.jpg" alt="Lena Example"/></span>');
eq(h(Avatar, { name: 'Lena Example', size: 'small', decorative: true }), '<span class="isa-avatar isa-avatar--small" aria-hidden="true">LE</span>');

const items = [{ href: '/', label: 'Home' }, { href: '/rankings', label: 'Rankings', current: true }];
eq(h(Nav, { items, 'aria-label': 'Main' }), '<nav aria-label="Main"><ul class="isa-nav"><li><a class="isa-nav__link" href="/">Home</a></li><li><a class="isa-nav__link" href="/rankings" aria-current="page">Rankings</a></li></ul></nav>');
const header = render(h(Header, { brand: 'Sport Hub', items, actions: h(Button, { variant: 'secondary', size: 'small' }, 'Sign in') }));
const menuHeader = render(h(Header, { brand: 'Sport Hub', items, menuActions: h(Button, { variant: 'secondary' }, 'Sign in') }));
assert.ok(menuHeader.includes('aria-label="Menu"'), 'Header: menu button with menuActions');
const actionOnly = render(h(Header, { brand: 'Sport Hub', menuActions: h(Button, null, 'Sign in') }));
assert.ok(actionOnly.includes('class="isa-header__menu-button"'), 'Header: menuActions alone still gets a menu button');
for (const part of ['<header class="isa-header" data-isa-surface="brand">', '<a class="isa-header__brand" href="/">Sport Hub</a>', '<nav aria-label="Main" class="isa-header__nav">', 'class="isa-header__menu-button" aria-label="Menu" aria-haspopup="dialog"', '<dialog class="isa-drawer"', 'Sign in</button>']) assert.ok(header.includes(part), `Header: missing ${part} in ${header}`);
eq(h(Footer, { links: [{ href: '/faq', label: 'FAQ' }], note: 'ISA' }), '<footer class="isa-footer"><nav aria-label="Footer"><ul class="isa-footer__links"><li><a href="/faq">FAQ</a></li></ul></nav><p class="isa-footer__note">ISA</p></footer>');
eq(h(SkipLink, null), '<a class="isa-skip-link" href="#main">Skip to content</a>');

assert.deepEqual(pageList(5, 12), [1, null, 4, 5, 6, null, 12]);
assert.deepEqual(pageList(1, 3), [1, 2, 3]);
assert.deepEqual(pageList(2, 5), [1, 2, 3, 4, 5]);
assert.deepEqual(pageList(1, 1), [1]);
const pag = render(h(Pagination, { page: 1, pageCount: 12, onPageChange() {} }));
for (const part of ['<nav aria-label="Pagination" class="isa-pagination">', 'aria-label="Previous page" type="button" class="isa-pagination__item" disabled=""', 'aria-label="Page 1" aria-current="page"', 'class="isa-pagination__gap"', 'aria-label="Page 12"', 'aria-label="Next page"']) assert.ok(pag.includes(part), `Pagination: missing ${part} in ${pag}`);
has(h(Pagination, { page: 2, pageCount: 3, getHref: (p) => `?page=${p}` }), '<a aria-label="Page 3" class="isa-pagination__item" href="?page=3">3</a>', 'href="?page=1"');
for (const pageCount of [1, 0]) {
  const one = render(h(Pagination, { page: 1, pageCount, onPageChange() {} }));
  for (const part of ['aria-label="Previous page" type="button" class="isa-pagination__item" disabled=""', 'aria-label="Page 1" aria-current="page"', 'aria-label="Next page" type="button" class="isa-pagination__item" disabled=""']) assert.ok(one.includes(part), `Pagination with ${pageCount} pages: missing ${part} in ${one}`);
  assert.ok(!one.includes('Page 0') && !one.includes('Page 2'), one);
}
assert.deepEqual(pageList(1, 0), [1]);

eq(h(Breadcrumbs, { items: [{ href: '/', label: 'Home' }, { href: '/events', label: 'Competitions' }, { label: 'Results' }] }),
  '<nav aria-label="Breadcrumb" class="isa-breadcrumbs"><ol><li><a href="/">Home</a></li><li><a href="/events">Competitions</a></li><li><span aria-current="page">Results</span></li></ol></nav>');
eq(h(EmptyState, { title: 'No events yet', actions: h(Button, null, 'Register an event') }, 'Events appear here.'),
  '<div class="isa-empty"><h3 class="isa-empty__title">No events yet</h3><p class="isa-empty__text">Events appear here.</p><div class="isa-empty__actions"><button class="isa-button" type="button">Register an event</button></div></div>');
eq(h(EmptyState, { title: 'Nothing', plain: true, titleAs: 'h2' }), '<div class="isa-empty isa-empty--plain"><h2 class="isa-empty__title">Nothing</h2></div>');
const Probe = () => { useToast(); return 'ok'; };
eq(h(ToastProvider, null, h(Probe)), 'ok<div class="isa-toast-region" role="region" aria-label="Notifications" aria-live="polite"></div>');
assert.throws(() => render(h(Probe)), /ToastProvider/);

{
  const out = render(h(Autocomplete, { label: 'Country', id: 'c', name: 'country', value: 'SUI', options: [{ value: 'SUI', label: 'Switzerland' }, { value: 'BRA', label: 'Brazil' }] }));
  for (const part of ['<label class="isa-label" for="c">Country</label>', 'role="combobox"', 'aria-expanded="false"', 'aria-controls="c-list"', 'value="Switzerland"', '<input type="hidden" name="country" value="SUI"/>', 'role="listbox"', 'id="c-list-0" role="option" aria-selected="true"', '<span>Switzerland</span></li>', '<p class="isa-autocomplete__empty" role="status" hidden="">No matches</p>'])
    assert.ok(out.includes(part), `Autocomplete: missing ${part}\n${out}`);
}
{
  const options = [{ value: 'SUI', label: 'Switzerland' }];
  has(h(Autocomplete, { label: 'Country', name: 'c', value: 'Austria', options, allowCustomValue: true }), 'value="Austria"', '<input type="hidden" name="c" value="Austria"/>');
  has(h(Autocomplete, { label: 'Country', value: 'SUI', options, allowCustomValue: true }), 'value="Switzerland"');
  has(h(Autocomplete, { label: 'Country', value: 'Austria', options }), 'value=""');
  assert.ok(!/allowcustomvalue/i.test(render(h(Autocomplete, { label: 'Country', options, allowCustomValue: true }))), 'Autocomplete: allowCustomValue must not reach the DOM');
}
{
  const out = render(h(Filters, { label: 'Filter athletes', onReset() {}, activeCount: 2 }, h(TextField, { label: 'Name', id: 'n' })));
  for (const part of ['class="isa-button isa-button--neutral isa-filters__toggle" aria-expanded="false"', 'Filters (2)', 'role="group" aria-label="Filter athletes"', '<button type="button" class="isa-button isa-button--ghost">Reset</button>'])
    assert.ok(out.includes(part), `Filters: missing ${part}\n${out}`);
}
eq(h(Page, null, h(Main, { narrow: true }, h(PageTitle, { title: 'Results' }, 'Lead'), h(Hero, { src: '/a.jpg', alt: '', caption: 'Photo: X' }))),
  '<link rel="preload" as="image" href="/a.jpg"/><div class="isa-page"><main tabindex="-1" id="main" class="isa-main isa-main--narrow"><div class="isa-page-title"><h1>Results</h1><p>Lead</p></div><figure class="isa-hero"><img src="/a.jpg" alt=""/><figcaption>Photo: X</figcaption></figure></main></div>');

{
  const out = render(h(ThemeToggle, { className: 'isa-header__button' }));
  assert.ok(out.startsWith('<button type="button" class="isa-header__button" aria-pressed="false" aria-label="Dark mode">'), out);
}

// Table row selection
{
  const cols = [{ key: 'name', header: 'Athlete', rowHeader: true }, { key: 'c', header: 'Country' }];
  const rs = [{ id: 'a', name: 'Ana', c: 'BR' }, { id: 'b', name: 'Ben', c: 'CH' }];
  const out = render(h(Table, { caption: 'R', columns: cols, rows: rs, rowKey: (r) => r.id, selectable: true, selectedRows: ['b', 'zz'], onSelectionChange() {} }));
  assert.ok(out.includes('<th scope="col" class="isa-table__select"><label class="isa-table__check"><input type="checkbox"'));
  assert.ok(out.includes('Select all rows'));
  assert.ok(out.includes('<span class="isa-visually-hidden">Select Ana</span>'));
  assert.ok(/<input type="checkbox" checked=""\/><span class="isa-visually-hidden">Select Ben/.test(out), 'Ben is checked');
  assert.ok(!/checked=""\/><span class="isa-visually-hidden">Select Ana/.test(out), 'Ana is not checked');
  assert.ok(!out.includes('selectable=') && !out.includes('rowlabel='));
  const labelled = render(h(Table, { caption: 'R', columns: [{ key: 'n', header: 'N' }], rows: [{ n: 1 }], rowKey: (r) => r.n, selectable: true, onSelectionChange() {}, rowLabel: () => 'Team 1', labels: { selectAll: 'Alle', selectRow: (n) => `${n} auswählen` } }));
  assert.ok(labelled.includes('Alle') && labelled.includes('Team 1 auswählen'));
  lacks(h(Table, { caption: 'R', columns: cols, rows: rs }), 'isa-table__select');
}
// Pickers: a button named by label + value, a hidden panel with native inputs.
{
  const opts = [{ value: 'w', label: 'World' }, { value: 'c', label: 'Continental' }, { value: 'n', label: 'National' }];
  const m = render(h(MultiSelectField, { label: 'Show', id: 's', options: opts, value: ['w', 'n'], name: 'show', help: 'Pick any' }));
  assert.ok(m.includes('<label class="isa-label" id="s-label" for="s">Show</label>'));
  assert.ok(m.includes('aria-expanded="false" aria-controls="s-panel" aria-labelledby="s-label s-value" aria-describedby="s-help"'));
  assert.ok(m.includes('<span id="s-value" class="isa-picker__value">2 selected</span>'));
  assert.ok(m.includes('<div class="isa-picker__panel" id="s-panel" hidden="">'));
  assert.ok(m.includes('<legend class="isa-visually-hidden">Show</legend>'));
  assert.ok(m.includes('<input type="checkbox" name="show" checked="" value="w"/>'));
  assert.ok(m.includes('<input type="checkbox" name="show" value="c"/>'));
  const none = render(h(MultiSelectField, { label: 'Show', id: 's', options: opts, value: [], placeholder: 'All' }));
  assert.ok(none.includes('class="isa-picker__value isa-picker__value--placeholder">All</span>'));
  const one = render(h(MultiSelectField, { label: 'Show', id: 's', options: opts, value: ['c'], labels: { count: (n) => `${n} gewählt` } }));
  assert.ok(one.includes('<span id="s-value" class="isa-picker__value">Continental</span>') && !one.includes('gewählt'));
  assert.ok(render(h(MultiSelectField, { label: 'Show', options: opts, value: ['c', 'w'], labels: { count: (n) => `${n} gewählt` } })).includes('2 gewählt'));
  const err = render(h(MenuSelectField, { label: 'Size', id: 'z', options: opts, value: 'c', error: 'Pick one' }));
  assert.ok(err.includes('class="isa-picker isa-picker--invalid"') && err.includes('aria-describedby="z-error"'));
  assert.ok(err.includes('<input type="radio" name="z-options" checked="" value="c"/>'), 'radios share a name so arrow keys stay in the group');
  lacks(h(MenuSelectField, { label: 'Size', options: opts, value: '' }), 'placeholder=');
}
console.log('React components: all checks passed.');
