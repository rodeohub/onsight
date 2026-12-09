---
name: verify-onsight
description: Check an Onsight component change in a real browser, the way a person uses it (mouse, keyboard, 360px, light and dark). Use after changing behavior/isa.js, components/*.css or components/*.examples.html, and before saying such a change is done.
---

# Verify Onsight

On trial (added 2026-12-03). Structure borrowed from the idea of Cursor's `create-verification-skill`: launch, doctor, drive, evidence, cleanup, feature map.

Scope: the plain HTML components and `behavior/isa.js`. For React stories use `test-stories` and `ui-review`. Do not add stories (AGENTS.md rule 7 under "Changing the system").

## Launch
Nothing to start. `scripts/behavior-harness.mjs` loads `components/<name>.examples.html` with the built `dist/` files straight from disk. Build first, because it reads `dist/`, not the sources:

    npm run build

## Doctor
    npm run test:behavior

If Chromium is missing: `npx playwright install chromium`. A failure here is a finding: report it before driving anything.

## Drive
1. Look up the component in `features.md`.
2. Screenshot it at 360px and 1024px, light and dark, into a new temporary folder:

       node scripts/behavior-harness.mjs <evidence dir> <name> [<name> ...]

   Open every screenshot and look at it. These show the resting state only.
3. Drive the thing you changed with a short script in a temporary folder (not in the repo). Use the mouse and the keyboard, and screenshot the open or active state:

       const { launch, openExample } = await import('<repo>/scripts/behavior-harness.mjs');
       const browser = await launch();
       const { page, errors, close } = await openExample(browser, 'dialog', { width: 360, theme: 'dark' });
       await page.getByRole('button', { name: 'Open dialog' }).click();
       await page.screenshot({ path: '<evidence dir>/dialog-open.png' });
       await close();
       await browser.close();
       console.log(errors);

   Find elements by role and name, as a person would. Calling functions inside `isa.js` does not prove the user path.
4. Check what tests cannot judge: focus ring visible on each stop, text not clipped or overlapping, touch targets 44px on one side (width or height) and at least 36px on the other, at least 8px between targets (including invisible hit areas), long text.

## Evidence
Report what you did, what you saw, and the screenshot paths. Say what you did not check. Screenshots prove this change once; do not commit them.

If you fixed or added behavior, add a test to `scripts/test-behavior.mjs`.

## Cleanup
The harness closes its own browser. Keep the evidence folder until the person has seen it.

## Upkeep
New interactive component or changed selector: update `features.md` and `scripts/test-behavior.mjs` in the same pull request.
