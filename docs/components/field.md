# Form fields

## 1. Metadata
- Status: draft (first version, 0.4.0)
- Source: `components/field.css`, `react/Field.js`
- Origin: extracted from the Slackline Sport Hub (`src/ui/Form`) and adapted
- Live examples: `components/field.examples.html` (rendered in `dist/preview.html`)

## 2. Overview
The parts of a form: label, help text, error text, text input, text area, select, file input, checkbox, radio, and a fieldset that groups checkboxes or radios.

| Need | Use |
| --- | --- |
| Short free text, email, number, date, URL | Text input with the right `type` |
| Long free text | Text area |
| One choice from 5 or more options | Select |
| One choice from 2 to 4 options | Radios in a fieldset |
| Several choices | Checkboxes in a fieldset |
| Several choices, little room (a filter) | [Multiselect](picker.md) |
| One choice whose options need icons | [Menu select](picker.md) |
| A single yes/no (consent) | One checkbox |
| Uploading files (photos, documents) | File input |

Not built yet: date picker, toggle switch, a drag-and-drop area for files. For suggestions while typing, see [Autocomplete](autocomplete.md). Use native inputs with `isa-input` until they exist.

## 3. Anatomy
Field: label, optional help text, control, optional error text, in that order. Help sits above the control so it is read first and stays visible above a phone keyboard.

## 4. Tokens used
`field.*` (bg, fg, placeholder, border, border-hover, border-invalid, accent, disabled and read-only), `text.default`, `text.muted`, `text.danger`, `border.focus`, `size.touch-target`, `radius.md`, `space.*`.

## 5. API
HTML classes:

| Class | On |
| --- | --- |
| `isa-field` | wrapper `<div>` around one field |
| `isa-field--inline` | added to the wrapper: label beside the control. For short, self-explanatory controls such as "Rows per page", without help text; an error wraps below |
| `isa-label` | `<label>` or `<legend>`; add `<span class="isa-label__optional">(optional)</span>` when optional |
| `isa-help`, `isa-error` | `<p>` with an `id`, linked by `aria-describedby` |
| `isa-input` | `<input>` and `<textarea>`; also `<input type="file">`, where the browser's "Choose file" button looks like a small neutral button |
| `isa-select` | `<span>` wrapped around a native `<select>` |
| `isa-check` | `<label>` wrapped around a checkbox or radio and its text |
| `isa-fieldset` | `<fieldset>` with a `<legend class="isa-label">` |
| `isa-label-row` | a `<div>` around the label and an info [Tooltip](tooltip.md), so the button sits beside the label (a `<label>` may hold only its control). In a fieldset, put the class on the `<legend>` itself, wrap the legend text in a `<span id>` and name the fieldset with `aria-labelledby` pointing to that span. The button follows the last word of the legend, also when it wraps. On a `<fieldset disabled>` the legend dims like the options, and the info button keeps working (HTML does not disable controls in the first legend) |

React: `import { TextField, TextArea, SelectField, FileField, Checkbox, Radio, Fieldset } from "@slacklineinternational/onsight/react"`.

| Component | Own props | Renders |
| --- | --- | --- |
| `TextField`, `TextArea`, `SelectField`, `FileField` | `label` (required), `help`, `error`, `optional`, `inline`, `tooltip`, `tooltipLabel` | the whole field, ids and ARIA wired up |
| `Checkbox` | `label` or children, `error` | `isa-check` row, with the error message after it |
| `Radio` | `label` or children | `isa-check` row |
| `Fieldset` | `legend` (required), `help`, `error`, `optional`, `tooltip`, `tooltipLabel` | group |

All other props go to the native control (`value`, `onChange`, `name`, `required`, `autoComplete`...), so they work with any form library. `optional` accepts a string for translated text.

## 6. States
Default, hover (darker border), focus (ring), invalid (`aria-invalid="true"`: thicker red border plus the error text), disabled, read-only. The error text color and the invalid border color use `!important`, so app styles cannot hide an error by accident; only an `!important` rule in an earlier layer (such as `base`) overrides them. Checked controls use the ISA green.

## 7. Accessibility
- Every control has a visible label. A placeholder is a hint, never the label.
- Mark the minority: if most fields are required, mark the optional ones with "(optional)" and set `required` on the others. No asterisks without explanation.
- Errors: text with an icon, linked to the control, saying how to fix it ("Enter a full email address, like name@example.org"). Never color alone. Validate when the user leaves the field or submits, not on every key press.
- Inputs are 16px text and at least 44px high; checkbox and radio rows are tappable across their whole width.
- Set `autocomplete` and the right `type` and `inputmode` so phones show the right keyboard and can fill in known data.
- Group related checkboxes or radios in a fieldset with a legend that asks the question.
- A single checkbox can show its own error (`<Checkbox error="...">`). It renders the label and the message as two siblings, so in a row or a widely spaced layout, wrap it in a `<div>`. A radio error belongs to the group: use `<Fieldset error="...">`.
- File input: a native `<input type="file">`, so it works with the keyboard, screen readers and the phone's camera and file picker. Say in the help text which files are accepted and how large they may be, and set `accept` to match (`accept="image/*"`, `accept=".pdf"`). The browser shows the button text and the file name in its own language, and it cannot be styled further. Its value cannot be set from code: read the files in `onChange` or from the form. Check type and size again after upload, and show what went wrong as the field's `error`.
- Tooltip (`tooltip`): an info button beside the label with a short extra hint, such as what a term means. Anything people need to fill in the field goes in `help`, which is always visible; tooltips are easy to miss on phones. The button is named "About <label>" (set `tooltipLabel` when the label is not plain text, or to translate). The hint is linked to the button, not to the control, so screen readers do not read it twice.
- One column on phones. Labels above controls, not beside them; the exception is the inline variant for short controls such as "Rows per page".

## 8. Example
```html
<div class="isa-field">
  <label class="isa-label" for="email">Email</label>
  <input class="isa-input" id="email" type="email" autocomplete="email"
         aria-invalid="true" aria-describedby="email-error">
  <p class="isa-error" id="email-error"><svg aria-hidden="true" ...></svg> Enter a full email address, like name@example.org.</p>
</div>

<div class="isa-field">
  <div class="isa-label-row">
    <label class="isa-label" for="size">Contest size</label>
    <span class="isa-tooltip">
      <button type="button" class="isa-button isa-button--ghost isa-button--icon isa-button--small" aria-label="About contest size" aria-describedby="size-tip"><svg aria-hidden="true" ...></svg></button>
      <span class="isa-tooltip__content" role="tooltip" id="size-tip">The size sets how many ranking points an event gives.</span>
    </span>
  </div>
  <span class="isa-select"><select id="size">...</select></span>
</div>

<fieldset class="isa-fieldset">
  <legend class="isa-label">Category</legend>
  <label class="isa-check"><input type="radio" name="category" value="women"> <span>Women</span></label>
  <label class="isa-check"><input type="radio" name="category" value="men"> <span>Men</span></label>
</fieldset>
```
```jsx
<TextField label="Email" type="email" autoComplete="email" error={errors.email} {...register("email")} />
<SelectField label="Country" name="country"><option>Switzerland</option></SelectField>
<FileField label="Event poster" accept="image/*" help="A JPG or PNG, up to 5 MB." onChange={(e) => setPoster(e.target.files[0])} />
<SelectField label="Contest size" tooltip="The size sets how many ranking points an event gives."><option>Small</option></SelectField>
<Fieldset legend="Disciplines">
  <Checkbox name="d" value="freestyle" label="Freestyle Highline" />
  <Checkbox name="d" value="speed" label="Speed Highline" />
</Fieldset>
```

## 9. Related
Buttons at the end of a form: primary submit first, neutral Cancel second ([button.md](button.md)). A failed submit also shows a danger [Alert](alert.md) above the form.

Changes from the Sport Hub version: not tied to Formik (plain props, any form library); inputs 44px high (were 32px) and always 16px text; focus ring instead of a green border; hover no longer turns the border brand green; error text is 14px with an icon and linked by `aria-describedby` (was 12px, color only); help text above the control; native checkbox and radio in ISA green; the select arrow follows the text color. Sport Hub's domain dropdowns (discipline, gender, contest size), the autocomplete and the link list stay in the Sport Hub for now.
