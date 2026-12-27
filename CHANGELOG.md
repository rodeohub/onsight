# Changelog

Versions follow semantic versioning: MAJOR for changes that can break projects (a role renamed or removed), MINOR for new roles, tokens or docs, PATCH for fixes. Projects install a tagged version, e.g. `npm install @slacklineinternational/onsight@0.16.0` (or from GitHub: `npm install github:rodeohub/onsight#v0.16.0`), and upgrade on purpose.

## Unreleased

## 0.27.0 (2026-12-27)
- New: projects can import the logos from the package, e.g. `@slacklineinternational/onsight/logos/sport/isa-sport-white.svg`. Before, the files were in the package but could not be imported.
- New: the four competition series logos from the Sport Hub (Masters, World Cup, World Championships, Youth) in `assets/logos/series/`, each in color, black, grey and white.
- New: Card has a small size (`size="small"`) and a selected look (`selected`, or `aria-current` on the link in HTML), and CardGrid has `size="small"`, with at least two cards per row on phones.

## 0.26.0 (2026-12-27)
- New: Card shows an avatar or icon at its own size, with padding and no background: `mediaFit="natural"`, or `isa-card__media--natural` in HTML. Pictures keep filling the picture area (`cover`, the default).
- Docs: the rule for Card images. Every picture fills the picture area; only avatars and icons do not.
- New: `isa-card-container`, a wrapper that makes a horizontal Card outside a grid follow its own width instead of the screen width.
- Changed: horizontal cards in a card grid now follow their own width: media on the left from 28rem (448px), stacked below that. Before, the screen decided: side by side on every screen from 640px, also in narrow columns, and stacked on every smaller screen, also in wide cards. If you restyled `isa-card-grid`: the `<li>` of a horizontal card no longer takes its width from the card. In a flex row or with `justify-items` it fills the space there is, so in a wrapping flex row each card takes a full line; in an `auto` column next to a `1fr` one it is 17.5rem wide, less on phones. Set a width on the `<li>` if you want another. A card grid of horizontal cards whose parent takes its width from the content, such as a centred flex column, gets narrower: give the grid `width: 100%`. Horizontal cards outside a grid do not change.
- Fix: an absolutely positioned image in the Card's picture area, such as a Next.js `fill` image, no longer covers the whole card, as long as the media comes before the body (React always does this). Anything else you positioned absolutely inside `isa-card__media` is now placed relative to the picture area, not the card.
- Fix: the focus ring of the info button in a field label is no longer partly hidden by a SelectField or MultiSelectField below it.
- Fix: the skip link now moves focus to `<main>`. React `Main` sets `tabIndex={-1}`; in plain HTML add `tabindex="-1"` to `<main id="main">`. The ring on main itself is hidden, since only the skip link focuses it.
- Fix: the skip link is at least 44px high and shows the Onsight focus ring (`border.focus`), not the browser default.
- Fix: in React Filters, Reset now also clears text typed into an Autocomplete without picking an option. The fields remount after `onReset`, so uncontrolled field state is reset too.
- Dev only: Filters story `ResetClearsUnpickedText`.
- Fix: a Dialog placed inside a brand or inverse surface no longer inherits the white focus ring, which was invisible on its panel in light mode (ISA-122).
- Fix: React `Fieldset` now merges a project's own `aria-describedby` with its help and error ids, as the other form fields do. Before, it replaced the project's value.

## 0.25.1 (2026-12-09)
- Fix: a Drawer placed inside a brand or inverse surface no longer inherits the white focus ring, which was invisible on its panel in light mode.
- Fix: in React Pagination with `getHref`, the disabled Previous or Next now has `role="link"`, so its name is valid for screen readers.
- Fix: the focus ring in the React Header's phone menu is now visible in light mode. The drawer now renders after `<header>`, not inside it, so project CSS or event handlers on the header no longer reach it.
- Dev only: Storybook stories for Avatar, Dialog, Drawer, EmptyState, Spinner, Theme, Toast and Tooltip.
- Dev only: Storybook stories for TextArea, SelectField, Checkbox, Radio and Fieldset, with keyboard, pointer and 44px touch target tests.
- Dev only: Storybook stories for Navigation, Header, Footer, Breadcrumbs, Pagination, Tabs, Page and Filters.

## 0.24.0 (2026-12-04)
- New: alpha primitives for overlay and shadow colors. `overlay.backdrop` and `shadow.md`/`shadow.lg` now reference alpha primitives with the same resolved values.

## 0.25.0 (2026-12-04)
- Changed: category-hue primitives use `tint` and `shade`; semantic color roles live in `tokens/semantic/modes/`. Existing `light`/`dark` primitive keys remain deprecated aliases.
- Changed: logo and decoration colors use `identity.*`; ISA badge roles use `category.isa-fg` and `category.isa-bg`. Old role names remain deprecated for one minor version, preserve resolved values, and warn through `onsight-audit`. `surface.brand` is unchanged.
- Compatibility: the breaking `data-mode`, storage-key, and JavaScript/React API rename is deferred to a future major. This release keeps `data-theme`, `isa-theme`, `setTheme`, `useTheme`, and `ThemeToggle`.
- Docs: color terminology now uses modes. The color-role family remains `text.*`; typography remains `text-style.*`.
- Dev only: `test:audit` verifies legacy token values and deprecation warnings.

## 0.23.0 (2026-12-04)
- New: `dist/tokens.json` now includes `type`, optional `description`, optional `reference`, and resolved `light` and `dark` values for every token emitted in `dist/tokens.css`. The existing flat `value` remains the resolved light value for backward compatibility for one minor version.
- Dev only: the build verifies that every CSS token has a matching JSON entry.

## 0.22.0 (2026-12-04)
- Changed: local-only tooltip, spinner and table color roles, plus component-only layout sizes, now use object-first variables in component CSS. Public visual values are preserved. Removed global names remain deprecated CSS aliases for this minor version and are warned by `onsight-audit`.
- Docs: component locals are documented in each component and shared layout/color docs no longer list the moved names.

## 0.21.0 (2026-12-04)
- New: shared internal color concepts for light and dark modes. Semantic roles now point to concepts or primitives, never directly to other roles. Public role names, CSS variables, Tailwind classes and resolved values are unchanged.
- Dev only: the build loads each mode's concepts before its roles and rejects role-to-role references. `onsight-audit` rejects internal concept variables in projects. Concepts are not exposed in Tailwind.

## 0.20.0 (2026-12-03)
- New: Multiselect and menu select. `MultiSelectField` (pick several, checkboxes) and `MenuSelectField` (pick one, radios, options may have an `icon`) in React; in HTML, `isa-picker` with `data-isa-picker` and `isa.js`. A button that looks like a select opens a panel of native inputs. Docs: `docs/components/picker.md`.
- New: a tooltip beside a field's label: `tooltip` (and `tooltipLabel`) on `TextField`, `TextArea`, `SelectField` and `Fieldset`; in HTML, class `isa-label-row` around the label and an info Tooltip. The info button is named "About <label>".
- New: file input. `FileField` in React (same props as `TextField`, plus `accept` and `multiple`); in HTML, `<input type="file" class="isa-input">`. The browser's "Choose file" button looks like a small neutral button.
- New: selectable rows in `Table`: `selectable`, `selectedRows`, `onSelectionChange` (row keys from `rowKey`), `rowLabel` and `labels`. A checkbox column with a select-all box that shows a mixed state; selected rows are highlighted. In HTML, `isa-table__select` cells, and `data-isa-select` on the table for select-all through `isa.js`.
- Fix: hidden tooltips no longer take up space, so they cannot make a narrow page scroll sideways. Tooltips now fade in and disappear without a fade.
- Docs: how to lay out a table footer (count, Rows per page, Pagination) on one centered line, in `pagination.md` and the rankings example page.
- Dev only: stories for MultiSelectField and MenuSelectField, with keyboard and pointer tests.
- Dev only, no behavior change for projects: browser tests for `isa.js` (`npm run test:behavior`, also in CI); the two test scripts ship in `scripts/`.
- Dev only: Storybook stories for Table (sorting and row selection with interaction tests) and FileField.

## 0.19.0 (2026-12-02)
- New: `Table` columns take `width`, such as `'12rem'` or `'30%'`.
- Changed: React `Pagination` now stays visible when there is one page or none, with Previous and Next disabled. Before, it rendered nothing. To keep hiding it, use `{pageCount > 1 && <Pagination ... />}`.
- Fix: in the `isa.js` Autocomplete, reopening the list after picking shows all options again, not only the picked one.
- New: Autocomplete can keep text that matches no option: `allowCustomValue` in React, `data-isa-allow-custom` on the wrapper in HTML.
- Fix: React Autocomplete no longer empties the field when you edit the text after picking an option.
- New: `Table` takes `rowClassName`, to put a class on a row.
- New: `Checkbox` takes `error`: the message shows below it, linked to the box, with `aria-invalid`. For radios, keep using the `error` of `Fieldset`.
- New: inline fields, with the label beside the control, for short controls such as "Rows per page": class `isa-field--inline`, or the `inline` prop on `TextField`, `TextArea` and `SelectField`.
- Fix: error text color and the invalid border on inputs and selects now use `!important`, so unlayered app styles no longer hide errors. If your project recolors `.isa-error` or the invalid border on purpose, that override stops working unless it is an `!important` rule in an earlier layer such as `base`.
- Fix: `pageList` is now exported from `@slacklineinternational/onsight/react`, as the types already said.
- Fix: Autocomplete suggestions with a highlighted match no longer split into columns. The option label is now wrapped in a `<span>` (React and `isa.js`).
- Fix: Dialog stays centered when a CSS reset (such as Tailwind's) removes margins.
- Dev only, nothing changes for projects: Storybook with the accessibility addon and stories for Button, Badge, Alert, TextField, Card and Autocomplete (`npm run storybook`, `npm run test:stories`). Storybook is online at /storybook/ on the GitHub Pages site. CI has a new `stories` job and `main` is protected. The npm package is unchanged (`files` keeps dev tools out).

## 0.18.0 (2026-11-22)
- New: `npx onsight-init`. Run it in a project root after installing. It adds a marked Onsight section to the project's `AGENTS.md` (created if missing) that points agents to the installed package's `AGENTS.md`, docs and CHANGELOG, and links `AGENTS.md` from `CLAUDE.md`. Running it again only replaces its own section. `--dry-run` shows the changes first.
- `onsight-audit`: every finding now says what to use instead (a role for colors, the nearest token or Tailwind class for sizes).
- `onsight-audit`: new warnings for raw spacing, border radius and font sizes in CSS and for Tailwind values in brackets (`p-[13px]`, `text-[15px]`). Values of 2px or less are ignored. Warnings do not fail the audit unless you add `--strict`; colors still fail as before, so projects that passed still pass.
- `onsight-audit`: file paths print correctly on Windows.
- `npm run check` audits Onsight's own components with `--strict`.

## 0.17.4 (2026-11-15)
- First release published with npm trusted publishing (no token). Same content as 0.17.1 to 0.17.3.

## 0.17.3 (2026-11-15, not on npm)
- Fix: the trusted publishing setup. Not published: the preview page in `dist/` still showed the old version number.

## 0.17.2 (2026-11-15, not on npm)
- Publishing uses npm trusted publishing: GitHub publishes without a token. Nothing changes for projects.
- The placeholder version `0.0.0-stage` on npm is marked as deprecated.

## 0.17.1 (2026-11-15)
- Preview page: logos grouped into "ISA logo" and "Commission logos" (Education, Safety, Sport, Nature and Access), each in color and white.

## 0.17.0 (2026-11-15)
- **Logos:** new ISA Sport (`assets/logos/sport/`) and ISA Access (`assets/logos/access/`, Nature and Access Commission), in color, black, grey and white.
- Education and Safety replaced with Roberto's redrawn versions. All four commission logos now share one artwork and one size (567 x 328); file names are unchanged.
- Preview page and `assets/logos/README.md` list the new logos (minimum height 48px, like the other commission logos).

## 0.16.0 (2026-11-15)
- **Breaking:** the package is now `@slacklineinternational/onsight`, published on npm. Install with `npm install @slacklineinternational/onsight` and change imports from `onsight/...` to `@slacklineinternational/onsight/...` (for example `@slacklineinternational/onsight/react`, `@slacklineinternational/onsight/tailwind.css`).
- Every GitHub release now publishes to npm automatically (`.github/workflows/publish.yml`), with provenance.

## 0.15.0 (2026-11-15)
**Onsight is the official name** of the ISA design system (Roberto, 2026-11-15).
- **Breaking:** the package is now `onsight`. Change imports from `isa-design-system/...` to `onsight/...` (for example `onsight/react`, `onsight/tailwind.css`).
- The repository becomes `rodeohub/onsight` (install: `npm install github:rodeohub/onsight#v0.15.0`). GitHub forwards the old address.
- The audit command is `onsight-audit`; `isa-audit` still works.
- Unchanged: class and variable names keep the prefix `isa-`.

## 0.14.0 (2026-11-15)
- The design system has a name: **Onsight**. Display name only; the package name, the repository and the `isa-` prefixes do not change.
- Preview page: the ISA wide logo at the top; the color roles are grouped (text, surfaces, borders and focus, buttons and actions, form fields, selected and small parts, status, categories, brand) with jump links.
- The [preview page](https://rodeohub.github.io/onsight/) is online on GitHub Pages, from `main`. `index.html` at the root forwards to `dist/preview.html`.

## 0.13.2 (2026-11-14)
- Logo rules in `assets/logos/README.md` and on the preview page: minimum sizes, clear space, which shape and variant to use, what not to do. Based on the ISA CD Manual.

## 0.13.1 (2026-11-14)
- Preview page (`dist/preview.html`): table of contents (side bar on wide screens, a "Contents" box on phones), a "Back to top" button, and new sections before the components: Principles, Brand colors (with scales and category colors), Logos, Typography, Spacing and shape.
- Education color logo corrected to the official colors.

## 0.13.0 (2026-11-14)
- **Logos** added in `assets/logos/`: ISA (default, wide, minimal), Education, Safety and the certification marks (instructor, judge, rigger), as SVG in color, black, grey and white. Not covered by the MIT License. Which variant to use where: `assets/logos/README.md`.

## 0.12.1 (2026-11-14)
- Dark mode: header and footer are deep green (`surface.brand` = green 900 in dark mode).

## 0.12.0 (2026-11-14)
- **Dark mode.** The semantic mode file is `tokens/semantic/modes/dark.json`; every contrast pair is checked in both modes. Set `data-theme="dark"` on `<html>`, or `data-theme="system"` to follow the device. Pages without `data-theme` stay light.
- Mode switch: `data-isa-theme-toggle` buttons (handled by `dist/isa.js`, choice remembered), `setTheme` and `isDark`, React `ThemeToggle` and `useTheme`. These theme-named APIs remain unchanged in this minor. New class `isa-header__button` for icon buttons in the header.
- New role `surface.raised` for dialogs, drawers, the autocomplete list and elevated cards (same as the page in light, one step lighter in dark).
- Fix: mode values are now written after light-mode values in `dist/tokens.css`, so they can override them.

## 0.11.0 (2026-11-14)
- **Footer** is now green like the header (`surface.brand`, white text and links, white focus ring). It was light gray. No markup change.

## 0.10.1 (2026-11-14)
- `examples/sporthub-rankings.html`: a full example page (a mock of the Sport Hub rankings page with placeholder data) built only from the system. `scripts/standalone-example.mjs` writes a single-file copy for sharing.
- Docs: Barlow and Barlow Condensed are also the fonts for print and slides.

## 0.10.0 (2026-11-14)
- Tailwind: short class names for text, surface and border roles (`text-muted`, `bg-subtle`, `border-strong`); the long names (`text-text-muted`) keep working. Text styles as one class each: `type-h1` to `type-h4`, `type-display`, `type-body`, `type-body-sm`, `type-label`, `type-button`, `type-badge`. `ease-standard`.
- New tokens: `border-width.thin` and `thick`, `icon.sm` to `xl`, `opacity.muted`, `easing.standard`. Components use `border-width.thin`.
- `npm run test:tailwind` compiles the theme with the real Tailwind v4 (also in CI).

## 0.9.0 (2026-11-14)
- The last three components from the Slackline Sport Hub, adapted: **Autocomplete** (keyboard and screen reader support), **Filters** (the filter row above a table) and **Page layout** (`Page`, `Main`, `Container`, `PageTitle`, `Hero`).
- `dist/isa.js` also handles autocomplete fields and the filters toggle.
- New tokens `z.dropdown`, `size.content-narrow`, `size.hero-min`, `size.hero-max`, `size.dropdown-max`, `size.filter-min`, `size.filter-max`.

## 0.8.0 (2026-11-14)
- New components that the Slackline Sport Hub does not have: **Breadcrumbs**, **Empty state** and **Toast** (CSS classes and React: `Breadcrumbs`, `EmptyState`, `ToastProvider`, `useToast`).
- `dist/isa.js` exports `showToast` and handles `data-isa-toast` buttons.
- New tokens `z.toast`, `size.toast-max`, `size.empty-max`.

## 0.7.0 (2026-11-14)
- New components, extracted from the Slackline Sport Hub and adapted: **Drawer**, **Avatar**, **Header, Nav, Footer and SkipLink**, and **Pagination**.
- The header switches between a link bar and a menu drawer at 768px in CSS.
- New role `surface.brand-strong`; new sizes for drawer and avatar.

## 0.6.0 (2026-11-14)
- New components, extracted from the Slackline Sport Hub and adapted: **Card** (with card grid), **Table** (presentation only; sorting and paging stay in the project), **Spinner** and **Tooltip**.
- `dist/isa.js` also handles tooltips (Escape, staying inside the screen).
- New roles `table.*`, `tooltip.*`, `spinner.*`; new tokens `z.sticky`, `z.tooltip` and sizes for spinner, tooltip and cards. New utility class `isa-visually-hidden`.

## 0.5.0 (2026-11-14)
- New components, extracted from the Slackline Sport Hub and adapted: **Tabs** (underline, large, pill, and links for page navigation) and **Dialog** (built on the native `<dialog>`).
- `dist/isa.js`: a small script for plain HTML pages that makes tabs and dialogs work. React projects use `Tabs` and `Dialog` from `isa-design-system/react`.
- New roles `selected.*` and `overlay.backdrop`; new tokens `shadow.md`, `shadow.lg`, `size.dialog-max`.
- `docs/sporthub-differences.md`: what the Sport Hub would need to change to match the system.

## 0.4.0 (2026-11-14)
- New components, extracted from the Slackline Sport Hub and adapted: **Alert** and **form fields** (label, help and error text, text input, text area, select, checkbox, radio, fieldset). CSS classes plus React components (`Alert`, `TextField`, `TextArea`, `SelectField`, `Checkbox`, `Radio`, `Fieldset`).
- New `field.*` color roles with checked contrast pairs.

## 0.3.0 (2026-11-14)
- First components, extracted from the Slackline Sport Hub and adapted: **Button** and **Badge**. Plain CSS in `dist/components.css` (classes `isa-button`, `isa-badge`) and React wrappers in `isa-design-system/react`.
- New button roles: neutral, ghost, danger-secondary, and active states. New token `size.control-sm`.
- `dist/preview.html` now shows live component examples.
- 60 more contrast pairs checked (button states, badges on light surfaces).
- `npm run check` also audits `components/`; `npm run test:react` checks the React output.

## 0.2.0 (2026-11-14)
- Green 600 changed to `#00827E` (AA with white text). Primary buttons use green 600; links stay green 700.
- Badge (category) colors: new red and green, different from the ISA red and green used for errors and success; added violet; added `brand` (ISA green) for ISA-specific badges.
- Focus ring for dark and brand surfaces: `border.focus-inverse`.
- Fonts are self-hosted: files ship in `dist/fonts/`, no requests to Google.
- `isa-audit` (run with `npx isa-audit <folder>`) now also finds Tailwind palette classes, named colors, modern color functions and primitive tokens, and ignores comments.
- Tailwind breakpoints fixed (they did not work in 0.1.0).
- LICENSE added: MIT, excluding the ISA name and logos; fonts under the SIL Open Font License.
- Accessibility wording corrected (AA vs house rules).

## 0.1.0 (2026-11-14)
- First version: official ISA palette, Barlow Condensed and Barlow, semantic color roles, contrast check, audit script, docs and agent instructions.
