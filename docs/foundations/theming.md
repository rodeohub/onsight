# Color modes

Onsight has two color modes: light (default) and dark (added in v0.12.0,
Roberto 2026-11-14). Components need no changes when a mode changes because
they use semantic roles.

## How it works
1. **Primitive tokens** (`tokens/primitive/`): raw values, the same in every mode.
2. **Shared concepts** (`tokens/semantic/concepts/light.json`, `dark.json`): internal mode-aware aliases for stable intent. They point directly to primitives.
3. **Semantic roles** (`tokens/semantic/modes/light.json`, `dark.json`): what each value is for. Both files have the same keys and each role points to a primitive or shared concept, never another role.
4. **Projects and components** use roles only. A hard-coded color, primitive token, or internal concept variable can be wrong in a mode; `npx onsight-audit` finds them.

The build loads the concept file for each mode before that mode's role file.
Concepts and roles are emitted in mode-specific CSS. Concepts are not in
`:root` as shared semantic data and are not exposed in `dist/tailwind.css`.

`npm run check` tests every pair in `tokens/contrast-pairs.json` in both modes
(WCAG AA).

## Selecting a mode
The current compatibility API uses the `data-theme` attribute on `<html>`.
The proposed `data-mode` attribute and corresponding JavaScript, storage, and
React API renames are deferred to a future major release. This minor keeps the
existing names and behavior:

| Value | Result |
| --- | --- |
| none or `light` | Light. |
| `dark` | Dark. |
| `system` | Follows the device setting, until the person uses the switch. |

A project that supports dark mode starts with `<html data-theme="system">` and
offers a switch. The choice is remembered in the browser (`localStorage`, key
`isa-theme`). Projects that have not been checked in dark mode leave
`data-theme` out and stay light.

**The switch** is a toggle button:
```html
<button type="button" class="isa-header__button" data-isa-theme-toggle aria-pressed="false" aria-label="Dark mode">
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 7l5 -2M12 12h9M12 17l5 2"/></svg>
</button>
```
`dist/isa.js` makes it work and keeps `aria-pressed` right, also when the mode
changes from outside (another switch, a script that sets `data-theme`, or the
device changing while `data-theme` is `system`). In the header use
the class `isa-header__button`, an icon button whose pressed state is a white
ring. Elsewhere use a normal button (`isa-button isa-button--neutral`) with the
words "Dark mode" as visible text; pressed shows the selected colors and a
border. From a script:
`import { setTheme, isDark } from "@slacklineinternational/onsight/isa.js"`.

React: `<ThemeToggle showLabel />` outside the header (without `showLabel` it
is icon only and the label is the accessible name), or as a header action:
`<Header actions={<ThemeToggle className="isa-header__button" />} />`. For your
own control: `const [dark, setDark] = useTheme()`. The hook follows every
outside change, so several switches on a page stay in step.

**No flash on load:** put this as the first script in `<head>`, so a saved
choice applies before the page is drawn:
```html
<script>try{var t=localStorage.getItem('isa-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
```

## What changes in dark mode
- Surfaces are dark gray (`gray.900`, `800`, `700`), text is light.
- Links, outlines and focus rings use lighter greens and reds (`green.300`, `green.400`, `red.300`).
- Primary and danger buttons keep their colors (white text on green 600 and red 600).
- Status and category colors are the light-mode pairs swapped: light text on the dark hue.
- Shadows hardly show on dark. Things that float (dialogs, drawers, menus, elevated cards) use `surface.raised`, one step lighter than the page.
- Header and footer are deep green (green 900) with white text (Roberto, 2026-11-14).

## For projects
- Pictures and logos: use a white or light logo on dark and brand surfaces. Check photos and illustrations with transparent backgrounds in both modes.
- Do not use `opacity` or `filter` to "darken" things; use roles.
- Tailwind: the role classes (`bg-subtle`, `text-muted`) follow the active mode by themselves. A `dark:` variant is not needed.

## Adding another mode
Add `tokens/semantic/modes/<name>.json` with the same keys. The build emits
the matching selector through the current `data-theme` compatibility API, and
the contrast check covers the new mode.
