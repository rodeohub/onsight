# AGENTS.md: Onsight

You are working with **Onsight**, the official design system of the International Slackline Association (ISA). Call it Onsight in code comments, docs, commit messages and pull requests. The npm package is `@slacklineinternational/onsight`; classes and variables keep the prefix `isa-`. Read this file first. For the project status, open questions and decisions, read the "Pending actions", "Open questions" and "Next steps" sections of `DECISIONS.md` before you start. It is short on purpose: open the linked doc for the area you are about to change, not all of them.

## Task tracking
Work is tracked in Linear: team ISA (key `ISA`), project "Onsight Design System". When Roberto names an issue (for example "work on ISA-46") or asks you to work through the backlog, read it there. Branch names come from the issue (`roberto/isa-46-story-selectfield`). Skip issues that need Roberto's accounts or a decision, and ask first. Do not change an issue's status unless asked.

## Rules (always)
1. **Use semantic tokens only.** Colors come from `--isa-color-<role>` (or the Tailwind classes built from them, e.g. `bg-action-primary-bg`, `text-muted`, `bg-subtle`, `border-strong`; text styles as `type-h1`, `type-body`). Never write hex, rgb or hsl values, and never use primitive tokens (`--isa-color-green-700`) in a project. If no role fits, stop and propose a new role in this repo instead of inventing a value.
2. **WCAG 2.2 AA minimum.** Normal text 4.5:1, large text (24px+ or 18.66px+ bold) and UI parts 3:1, visible focus ring on everything interactive (`border.focus`, or `border.focus-inverse` on dark and brand surfaces), links in text underlined. House rule, stricter than AA: touch targets 44px on one side (width or height) and at least 36px on the other, at least 8px between targets. The roles are pre-checked; mixing roles that are not listed in `tokens/contrast-pairs.json` is not.
3. **Fonts:** Barlow Condensed for headings 20px and up, Barlow for everything else. Body text at least 16px on phones.
4. **Mobile first.** Every screen must work at 360px wide. Many ISA users are on phones.
5. **Native HTML first:** real `<button>`, `<a href>`, `<label>` + `<input>`. No clickable divs. Every page starts with a skip link and has one `<main id="main">` (use the page layout: `docs/components/page.md`).
6. **Reuse before you create.** Check `docs/components/` for an existing component or pattern. Use the `isa-*` classes (or the React components) for buttons, badges, alerts, form fields, tabs, dialogs, cards, tables, spinners, tooltips, drawers, avatars, the page header and footer, pagination, breadcrumbs, empty states, toasts, autocomplete, multiselect and menu select, filters and the page layout instead of styling your own. New patterns need a human decision; note them in your PR.
7. **Brand red and green 500 are for logos, large display text and decoration**, not small text or small buttons on white. Logos come from `assets/logos/` unchanged: never redraw or recolor one; use the white variant on green and dark surfaces, and keep the minimum sizes and, where there is room, the recommended clear space in `assets/logos/README.md`.
8. **Light and dark modes.** Roles change with the active mode. The current compatibility API uses `data-theme` on `<html>`; never hard-code colors, and check your UI in both modes. Things that float (menus, popovers) use `surface.raised`. See `docs/foundations/theming.md`.
9. **Before you say you are done** in a project: run `npx onsight-audit <your src folder>` (zero errors: no hard-coded colors; fix the warnings for raw spacing, radius and font sizes where you can; each finding says what to use instead) and check your UI at 360px, in light and dark.

## Where things are

This table links each project need to the Onsight file or resource that covers it.

| Need | File |
| --- | --- |
| Why things are the way they are, open questions | `DECISIONS.md` |
| Color roles, token naming, brand colors, category and status colors | `docs/foundations/color.md` |
| Fonts and text styles | `docs/foundations/typography.md` |
| Spacing, radius, breakpoints, layout | `docs/foundations/layout.md` |
| Accessibility rules | `docs/foundations/accessibility.md` |
| Color modes and dark mode architecture | `docs/foundations/theming.md` |
| Components: Button, Badge, Alert, form fields, Tabs, Dialog, Card, Table, Spinner, Tooltip, Drawer, Avatar, Header/Nav/Footer, Pagination, Breadcrumbs, Empty state, Toast, Autocomplete, Multiselect and menu select, Filters, Page layout (list, how to add more) | `docs/components/README.md` |
| A full example page to model new pages on | `examples/sporthub-rankings.html` |
| Component styles and live examples | `components/*.css`, `components/*.examples.html` |
| [Storybook](https://rodeohub.github.io/onsight/storybook/) (component states and accessibility tests): `npm run storybook`, `npm run test:stories` | `stories/`, `.storybook/` |
| React components | `react/` (`import { Button, Badge, Alert, TextField, ... } from "@slacklineinternational/onsight/react"`) |
| What differs from the Slackline Sport Hub (for its developers) | `docs/sporthub-differences.md` |
| Figma library (a mirror of this repo) | `docs/figma.md` |
| Logos (SVG): variants, minimum sizes, clear space, rules | `assets/logos/README.md` |
| Token sources (edit these) | `tokens/` |
| Built outputs (never edit by hand) | `dist/tokens.css`, `dist/tailwind.css`, `dist/tokens.json`, `dist/fonts.css`, `dist/components.css`, `dist/isa.js`, `dist/preview.html` (all decisions and components on the [preview page](https://rodeohub.github.io/onsight/)). `dist/tokens.json` includes `type`, `description`, `reference`, `value`, `light` and `dark`; `value` is the light compatibility value. |

## Using it in a project
- Tailwind v4: `@import "@slacklineinternational/onsight/fonts.css"; @import "@slacklineinternational/onsight/tailwind.css"; @import "@slacklineinternational/onsight/components.css" layer(components);` Put your own element styles (`p`, `input`) in `@layer base`: CSS outside any layer overrides the components.
- Plain HTML: load `dist/fonts.css`, `dist/tokens.css`, `dist/components.css` and, for tabs, dialogs, drawers, tooltips, toasts, autocomplete, multiselect and menu select, table row selection, filters and the mode switch, `dist/isa.js` as a module script; then use `var(--isa-color-text-default)` etc.
- Logos: import them from the package, e.g. `@slacklineinternational/onsight/logos/sport/isa-sport-white.svg` (folders and names: `assets/logos/README.md`). Do not copy them into the project.
- Install: `npm install @slacklineinternational/onsight`, then `npx onsight-init` in the project root. It adds a short Onsight section to the project's `AGENTS.md` (and links it from `CLAUDE.md`) so every agent session starts with these rules; run it again after upgrading. (or a tagged version straight from GitHub: `npm install github:rodeohub/onsight#v0.20.0`; the repo will move to the `slacklineinternational` GitHub account). Check `CHANGELOG.md` before upgrading.

## Changing the system (in this repo)
1. Edit `tokens/` (DTCG JSON) or `components/`, and the matching doc in `docs/`.
2. Add any new color pairing to `tokens/contrast-pairs.json`.
3. Run `npm run check` (builds `dist/`, fails below AA, audits `components/`) and look at `dist/preview.html`. Commit `dist/` with the change. After changing `behavior/isa.js` or `components/`, also run `npm run test:behavior` and use the `verify-onsight` skill (on trial).
4. Record decisions in `DECISIONS.md`. Brand-value changes need Roberto's OK.
5. Releases: bump `version` in package.json (semantic versioning, see `CHANGELOG.md`) and move the "Unreleased" notes under the new version, in a pull request. After it is merged, tag that commit on `main` as `vX.Y.Z`, push the tag, then publish a GitHub release for the tag. Publishing the release is what publishes to npm. Check that the new version appears on npm.
6. Writing style for docs: plain, concise, no em dashes.
7. React components: add or update the story in `stories/<Component>.stories.jsx` (one story per state, including disabled, long text and dark mode) and run `npm run test:stories`; accessibility violations fail it. Stories exist for Button, Badge, Alert, TextField, FileField, Card, Autocomplete, Table, MultiSelectField, MenuSelectField, Avatar, Dialog, Drawer, EmptyState, Spinner, ThemeToggle, Toast, Tooltip, TextArea, SelectField, Checkbox, Radio, Fieldset, Navigation, Header, Footer, Breadcrumbs, Pagination, Tabs, Page and Filters; ask Roberto before writing stories for anything else.

## Working on several issues at once
Several agents or branches in parallel conflict on the same shared files unless you plan for it.
1. **Do not edit `CHANGELOG.md` in a fix PR that runs in parallel.** Put the entry in the PR description under "Changelog entry:". The person running the batch, or the release PR, adds all entries in one commit.
2. **Built files conflict too.** CI fails if `dist/` is stale, so every PR commits it. If two branches change the same source area (for example `components/field.css`), never hand-merge `dist/`: merge `main`, resolve the source, run `npm run build`, and commit the result.
3. **Run `npm run test:react` before you push**, as CI does. It compares exact HTML, so a markup change needs the expected string in `scripts/test-react.mjs` updated.
4. **Plan the batch before starting.** List which files each issue touches. Issues that touch the same file are stacked (each branch starts from the previous one) or run one after another. Tell Roberto the merge order and that PRs must be merged one at a time.
5. **After each merge, re-sync the remaining branches at once** (merge `main` into them, never rebase), rebuild `dist/`, and push before Roberto merges the next one. Say when it is done.
6. After a merge, delete the remote branch (GitHub may already have done it), the local branch and the agent worktree.
