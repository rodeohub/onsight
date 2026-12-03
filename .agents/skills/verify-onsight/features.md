# Feature map

Names are `components/<name>.examples.html`.

| Name | How a person uses it | Handles | Gotchas |
| --- | --- | --- | --- |
| tabs | Click a tab; arrows, Home, End | `role="tab"`, `#ex-t1` to `#ex-t5`, panels `#ex-p1` to `#ex-p4` | `#ex-t5` is disabled. Only the first list has panels. |
| dialog | Open button; Escape, close, Cancel, dimmed area | buttons "Open dialog", "Withdraw from event" | `autofocus` field takes focus. |
| drawer | Same as dialog | buttons "Open drawer (right)", "Open drawer (left)" | At 360px there is little dimmed area to click. |
| navigation | Menu button opens a drawer | button "Menu" | The button is hidden from 768px. |
| tooltip | Hover or focus; Escape closes | `[aria-describedby="ex-tip-1"]`, `#ex-tip-1` | Showing is CSS only; script handles Escape and edge fitting. Hidden bubbles use `display: none`. |
| toast | Buttons show messages | "Show success", "Show error (stays until closed)" | Use `clock: true` to test timing. "Close" needs `exact: true`. |
| autocomplete | Type, arrows, Enter, click, Escape | `#ex-ac-country`, `input[name="country"]` | The value is in the hidden input. |
| picker | Button opens a panel of checkboxes (Show) or radios with icons (Discipline); Enter or Escape closes, a click outside or Tab away too | buttons "Show", "Discipline" (names start with the label), `#ex-show-button`, `#ex-disc-button`, `input[name="disc"]` | Radios close on a click, not on arrow keys. Clicking an option's text keeps focus in the panel. `#ex-size-button2` is disabled. |
| table (selection) | Header box selects or clears all rows; row boxes | checkbox "Select all rows", "Select Athlete 1" to "Select Athlete 3", `table[data-isa-select]` | One row starts checked, so the header starts mixed (`indeterminate`). |
| filters | Filters button on phones | button "Filters", `#ex-f-name` | Fields are always shown on wide screens. |
| theme switch | Button toggles light and dark | `[data-isa-theme-toggle]` | No example has one: add it and call `initTheme()`, or use `dist/preview.html`. |

In harness screenshots, headings and loose text in a serif font come from the bare test page, not from a bug. Controls under 44px (small button, toast close) have a 44px hit area in CSS, and a checkbox's target is its whole label: check that before reporting.
