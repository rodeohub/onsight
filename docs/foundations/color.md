# Color

Source: `tokens/primitive/color.json` (values), `tokens/semantic/modes/light.json` (roles). Preview: `dist/preview.html`.

## Rule
Use roles, not palette values. `var(--isa-color-text-default)`, not `var(--isa-color-gray-700)` and never `#29292A`.

## Roles
The table lists the available roles, what they are for, and where not to use them.

| Role | Use for | Not for |
| --- | --- | --- |
| `text.default` | Body text, headings | |
| `text.muted` | Help text, captions, metadata | Anything on brand or dark surfaces |
| `text.link`, `text.link-hover` | Links | Buttons |
| `text.danger` | Error messages next to fields | Large alert backgrounds (use `status.*`) |
| `text.inverse` | Text on `surface.brand`, `surface.inverse`, primary and danger buttons | Light surfaces |
| `surface.default / subtle / muted` | Page, sections, cards, table stripes | |
| `surface.brand` | Header bars, hero bands with inverse text | Large decorative fills behind dark text |
| `border.default` | Dividers, card outlines | Input borders (too light) |
| `border.strong` | Input borders, outlines that must be seen | |
| `border.focus` | Focus ring (2px, 2px offset) | |
| `action.primary-*` | The main action in a view (one per area) | Several equal actions |
| `action.secondary-*` | Other actions | |
| `action.danger-*` | Destructive actions (delete, withdraw); confirm first | |
| `identity.red / green / gray` | Logos, large display text (24px+), illustrations, decoration | Small text, small buttons, icons that carry meaning |

`surface.brand` remains the role for header bars and brand areas. The old
`brand.red`, `brand.green`, and `brand.gray` names stay as deprecated aliases
for one minor version; use `identity.*` instead.

## Status colors
`status.success / danger / warning / info`, each a `-fg` + `-bg` pair, for alerts, toasts and inline messages. Always pair color with an icon or text ("Error: ..."), never color alone.

## Category colors
For badges and tags that sort content (disciplines, contest levels, roles). Separate from brand and status: a red category badge does not mean "error".

Pairs: `category.<name>-fg` on `category.<name>-bg`, names: neutral, isa
(ISA green, for ISA-specific badges such as "ISA verified"), red, green, blue,
teal, orange, yellow, pink, violet, purple. All pass AA. The category red and
green are deliberately different from the ISA red and green used for errors
and success.

The old `category.brand-fg` and `category.brand-bg` names remain as deprecated
aliases for one minor version. Use `category.isa-fg` and `category.isa-bg`.

Category-hue primitives use `tint` and `shade`. Their old `.light` and `.dark`
keys remain deprecated aliases for one minor version.

Which category gets which color is decided per project (for SportHub, in the SportHub code), not here.

Rules: badge text is uppercase, `text-style.badge`, at least 12px; never rely on the color alone (the label always names the category).

## Tailwind class names
Every role is a color in Tailwind under its full name: `bg-action-primary-bg`, `text-status-danger-fg`. Text, surface and border roles also have short forms: `text-muted` (= `text.muted`), `bg-subtle` (= `surface.subtle`), `border-strong` (= `border.strong`). The default Tailwind palette (`bg-red-500`) is removed on purpose.

## Naming tokens

### Token layers

Each token name points to one layer down, not across or around the hierarchy:

1. **Primitive**: a raw value, such as `{color.green.600}`.
2. **Concept**: a reusable visual concept, such as `{color.green.600}` used behind a green emphasis decision.
3. **Role**: semantic intent, such as `action.primary-bg`.
4. **Local component token**: a component-specific decision, such as `--isa-table-color-header-bg`.

Read the chain from primitive to concept to role to local component token, with each hop using the layer immediately below it. A primitive is the value behind a concept; a concept supports a role; and a role backs a local component token.

The full examples are `--isa-color-green-600` for a primitive, `action.primary-bg` for a role, and `--isa-table-color-header-bg` for a local component variable. Projects use semantic roles, not primitives. Component decisions stay local; for example, `--isa-table-color-header-bg` aliases `surface.subtle`.

Shared concepts in `tokens/semantic/concepts/light.json` and `dark.json` are
internal aliases for stable cross-role intent. They point directly to
primitives and change by mode. Semantic roles point to concepts or primitives,
never to another role. Concepts are loaded before roles for their mode and
are not exposed as Tailwind classes. Projects must use public roles such as
`text.default`, `surface.subtle`, or `action.primary-bg`; `onsight-audit`
rejects internal concept variables.

`text.*` names are color roles. Typography uses `text-style.*` tokens and
`type-*` classes. The shared word does not mean these are the same token family.

### Name order

Use `{namespace}-{category}-{concept}-{variant}-{property}-{state}`. The namespace and category are usually `isa` and `color`:

`--isa-color-action-primary-bg-hover`

This name means:

- `action`: category and concept;
- `primary`: intent and variant;
- `bg`: property;
- `hover`: state.

Other real names may omit parts that do not apply. Mode names such as `light`,
`dark`, `default-mode`, or `compact-mode` never belong in semantic role names.
Modes swap the values behind the same role. Preserving public role names and
the existing CSS and Tailwind API is part of every rename or promotion.

### Concept groups

Use `fg`, `bg`, and `border` for property pairs inside concept groups. These describe the actual surfaces and text used together:

- `--isa-color-status-danger-fg` and `--isa-color-status-danger-bg`;
- `--isa-color-category-red-fg` and `--isa-color-category-red-bg`;
- `--isa-color-action-primary-fg` and `--isa-color-action-primary-bg`.

Use `text`, `surface`, and `border` only for neutral page roles that back the short Tailwind forms:

- `text.muted` backs `text-muted`;
- `surface.subtle` backs `bg-subtle`;
- `border.strong` backs `border-strong`.

Do not put intent colors under `text`, `surface`, or `border` by default. `status`, `action`, `category`, `brand`, and other concepts express intent. The exception is `text.danger`, which is the semantic role for inline field errors and error messages next to controls.

### Action axes

Actions use intent first, then emphasis:

`action.{intent}-{emphasis}-{property}-{state}`

- `primary` combines intent and emphasis: it means the default primary, high-emphasis action.
- `danger` remains an intent and may combine with an emphasis variant.
- `neutral` and `ghost` are emphasis-only; they carry no separate intent.
- `secondary` is the established emphasis variant for a lower-emphasis action.

Existing names stay, even where the old structure is not fully normalized. Real examples are `action.primary-bg-hover`, `action.danger-secondary-bg-hover`, `action.neutral-bg-hover`, and `action.ghost-bg-hover`. Those names distinguish primary intent, danger intent, and emphasis-only neutral or ghost actions without renaming public roles.

### Defaults and states

Use `default` explicitly for a base role. Omit it for states. For example:

- `--isa-color-text-default` is the base text role;
- `--isa-color-action-primary-bg-hover` is a state, so it omits `default`;
- `--isa-color-action-primary-bg` is the base property of an action role.

Do not rename a base role to `base`, `normal`, or `rest`; use the explicit `default` rule where the role needs it.

### Scale naming

- Color primitives use ordered scales from `50` through `900`, such as `--isa-color-green-700`.
- Space uses numeric names in 4px steps, such as `--isa-space-4` for 16px and `--isa-space-8` for 32px.
- Radius, font size, breakpoints, icon, and shadow use t-shirt sizes, such as `--isa-radius-md`, `--isa-font-size-xl`, `--isa-breakpoint-md`, `--isa-icon-lg`, and `--isa-shadow-md`.
- Heading sizes are enumerated as heading levels or named text styles, not arbitrary scale values. Existing real examples include `--isa-text-style-h1-size`, `--isa-text-style-h2-size`, and `--isa-text-style-body-size`, backed by the `type-h1`, `type-h2`, and `type-body` classes.

### Component promotion

Start a component-specific token for a component decision. Promote it to a shared role only when the decision is stable and has genuine cross-component reuse and shared intent. Three or more consumers are a review signal, not a hard gate. One consumer or a one-off visual match is not enough for promotion.

For example, `--isa-table-color-header-bg` and `--isa-table-color-row-hover-bg` are local table variables. Promote a shared role only after components reuse it for the same intent, not just the same gray value. Related issues: [ISA-65](https://linear.app/slacklineinternational/issue/ISA-65) and [ISA-62](https://linear.app/slacklineinternational/issue/ISA-62).

The naming rules follow Nathan Curtis's [Naming Tokens in Design Systems](https://medium.com/eightshapes-llc/naming-tokens-in-design-systems-9e86c7444676).

## Raised surfaces and modes
`surface.raised` is for things that float above the page: dialogs, drawers,
menus, and elevated cards. In light mode it equals `surface.default`; in dark
mode it is one step lighter, because shadows hardly show. Roles keep the same
names in every mode; see [theming.md](theming.md).
