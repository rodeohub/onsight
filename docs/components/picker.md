# Multiselect and menu select

## 1. Metadata
- Status: draft (first version, unreleased)
- Source: `components/picker.css`, `behavior/isa.js` (`initPickers`), `react/Picker.js`
- Origin: new, from the Slackline Sport Hub's custom menus (GitHub issue 9): the world records "Show" filter, and the discipline, gender and contest size menus with icons
- Live examples: `components/picker.examples.html` (rendered in `dist/preview.html`)

## 2. Overview
A button that looks like a select and opens a small panel of choices. Two kinds share it:
- **Multiselect** (`MultiSelectField`): pick several, with checkboxes. For a filter or a short form field where a fieldset of checkboxes would take too much room.
- **Menu select** (`MenuSelectField`): pick one, with radios. For when a native select is not enough because the options need an icon.

Not for: a single choice without icons (use a native Select, which phones show in their own picker), 2 to 4 options with room to show them (use radios or checkboxes in a fieldset), long lists to search (use [Autocomplete](autocomplete.md)), or actions (use buttons).

## 3. Anatomy
Label, optional help text, the button (the choice, or a placeholder, and an arrow), optional error text. The panel opens under the button: a fieldset of checkbox or radio rows, each with an optional icon before its text.

The button shows: the placeholder when nothing is picked, the option (with its icon) when one is picked, "3 selected" when several are.

## 4. Tokens used
The `field.*` roles of the button (bg, fg, placeholder, border, border-hover, border-invalid, accent, disabled), `surface.raised`, `border.strong`, `shadow.md`, `radius.md`, `z.dropdown`, `size.touch-target`, `border.focus`. Component local: `--isa-picker-size-max`.

## 5. API
HTML (needs `dist/isa.js`):
```html
<div class="isa-field">
  <label class="isa-label" id="show-label" for="show-button">Show</label>
  <div class="isa-picker" data-isa-picker data-isa-placeholder="All records" data-isa-count="{n} selected">
    <button type="button" class="isa-picker__button" id="show-button" aria-expanded="false"
            aria-controls="show-panel" aria-labelledby="show-label show-value">
      <span id="show-value" class="isa-picker__value isa-picker__value--placeholder">All records</span>
    </button>
    <div class="isa-picker__panel" id="show-panel" hidden>
      <fieldset class="isa-picker__options">
        <legend class="isa-visually-hidden">Show</legend>
        <label class="isa-check isa-picker__option"><input type="checkbox" name="show" value="world"> <span>World records</span></label>
      </fieldset>
    </div>
  </div>
</div>
```
- Menu select: radios with one `name` instead of checkboxes. An icon goes inside the option's `<span>`, before the text: `<span class="isa-picker__icon" aria-hidden="true"><svg ...></svg></span>`.
- `data-isa-placeholder`: the button text when nothing is picked. `data-isa-count`: the text for several, `{n}` is the number.
- Error: `isa-picker--invalid` on the `isa-picker`, and the `isa-error` message linked with `aria-describedby` on the button. Help text the same way.
- Disabled: `disabled` on the button.
- The inputs are real form inputs: they are submitted with the form, also while the panel is closed.

React: `import { MultiSelectField, MenuSelectField } from "@slacklineinternational/onsight/react"`. Both are controlled.

| Prop | Type | Default |
| --- | --- | --- |
| `label` | text | required |
| `options` | `[{ value, label, icon?, disabled? }]` | required |
| `value` | Multiselect: array of values. Menu select: one value, `''` for none | required |
| `onChange` | Multiselect: `(values) => void`. Menu select: `(value, option) => void` | |
| `placeholder` | button text when nothing is picked | `None selected`, `Choose` |
| `labels` | Multiselect: `{ count: (n) => string }`, for translation | `{n} selected` |
| `name` | name of the checkboxes or radios, for forms. Unique in the form: radios with one name are one group, so two menus sharing it would uncheck each other | |
| `help`, `error`, `optional`, `tooltip`, `tooltipLabel` | as in the other form fields | |
| `disabled` | disables the button | |

Other props go to the button. Values in `value` that match no option are kept (and sent back in `onChange`) but not counted or shown.

## 6. States
Closed, open (arrow turned over), nothing picked (placeholder in the placeholder color), one or several picked, option focused (focus ring on its box), option disabled, invalid (red border plus the error text), disabled.

## 7. Accessibility
- Native checkboxes and radios in a fieldset: screen readers announce them as usual, and the browser handles Space, the arrow keys between radios and form submission.
- The button is named by the label and the current choice ("Discipline Speed Highline") and says whether it is open (`aria-expanded`). It does not name itself: a button that points `aria-labelledby` at itself gets only its `<label>` text.
- Keyboard: Enter, Space or the arrow keys on the button open the panel and move focus to the picked option (or the first). Space checks a box. Arrow keys move between radios and pick, without closing. Enter or Escape closes and returns focus to the button. Tab away closes.
- Pointer: a click on the button or the label opens and closes. A click on an option or its text checks it; in a menu it also closes the panel. A click outside closes. A press inside the panel does not move focus out of it, so the panel also stays open in Safari and Firefox on macOS, which do not focus clicked boxes.
- Icons are decorative (`aria-hidden`): the option text must say it all. Do not use an icon alone.
- The panel is 44px per row, scrolls when long, and fits a 360px screen. It opens downward only.
- Use a placeholder that says what an empty choice means ("All records" for a filter, "None selected" in a form).

## 8. Example
```jsx
const [show, setShow] = useState([]);
<MultiSelectField label="Show" placeholder="All records" value={show} onChange={setShow}
  options={[{ value: "world", label: "World records" }, { value: "national", label: "National records" }]} />

const [discipline, setDiscipline] = useState("");
<MenuSelectField label="Discipline" placeholder="Choose a discipline" value={discipline} onChange={setDiscipline}
  options={[{ value: "freestyle", label: "Freestyle Highline", icon: <FreestyleIcon /> }, { value: "speed", label: "Speed Highline", icon: <SpeedIcon /> }]} />
```

## 9. Related
[Form fields](field.md) (native Select, checkboxes and radios in a fieldset), [Autocomplete](autocomplete.md) (search a long list), [Filters](filters.md). Changes from the Sport Hub version: one component for both menus instead of custom menus built from the autocomplete classes; native checkboxes and radios inside; the button carries the label and the choice in its name; 44px rows; icons are decorative and need a text label.
