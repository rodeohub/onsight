// Drives dist/isa.js in a real browser against components/*.examples.html, with mouse and keyboard.
//   npm run test:behavior      (needs Chromium: npx playwright install chromium)
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { launch, openExample } from './behavior-harness.mjs';

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

// One fresh page per test; script errors and missing files fail it.
const on = (title, name, options, run) => test(title, async () => {
  const { page, errors, close } = await openExample(browser, name, options);
  try { await run(page); assert.deepEqual(errors, []); } finally { await close(); }
});

const attr = (locator, name) => locator.getAttribute(name);
const focused = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim());
const visible = (locator, yes = true) => locator.waitFor({ state: yes ? 'visible' : 'hidden' });

describe('tabs', () => {
  on('click shows only the matching panel', 'tabs', {}, async (page) => {
    await page.click('#ex-t2');
    assert.equal(await attr(page.locator('#ex-t2'), 'aria-selected'), 'true');
    assert.equal(await attr(page.locator('#ex-t1'), 'aria-selected'), 'false');
    await visible(page.locator('#ex-p2'));
    await visible(page.locator('#ex-p1'), false);
  });
  on('arrows, Home and End move selection and skip disabled tabs', 'tabs', {}, async (page) => {
    await page.focus('#ex-t1');
    for (const [key, id] of [['ArrowRight', 'ex-t2'], ['End', 'ex-t4'], ['ArrowRight', 'ex-t1'], ['ArrowLeft', 'ex-t4'], ['Home', 'ex-t1']]) {
      await page.keyboard.press(key);
      assert.equal(await focused(page), id, `after ${key}`);
      assert.equal(await attr(page.locator(`#${id}`), 'aria-selected'), 'true');
    }
  });
  on('only the selected tab is in the Tab order', 'tabs', {}, async (page) => {
    await page.focus('#ex-t1');
    await page.keyboard.press('Tab');
    assert.equal(await focused(page), 'ex-p1');
  });

  // Own rows (ISA-116): eight tabs that scroll sideways, loaded after the page script.
  const row = (selected, disabled = []) => `<div class="isa-tabs" role="tablist" aria-label="Many" id="many">${
    ['Rankings', 'Events', 'Athletes', 'Judges', 'Records', 'Contests', 'Clubs', 'Results'].map((label, i) =>
      `<button type="button" class="isa-tab" role="tab" id="m${i}" aria-selected="${i === selected}"${disabled.includes(i) ? ' disabled' : ''}>${label}</button>`).join('')}</div>`;
  const mount = (page, markup) => page.evaluate(async (m) => {
    const { initTabs } = await import('/dist/isa.js');
    document.querySelector('main').innerHTML = m;
    initTabs();
  }, markup);
  const inside = (page, id) => page.evaluate((i) => {
    const t = document.getElementById(i).getBoundingClientRect(), r = document.getElementById('many').getBoundingClientRect();
    return t.left >= r.left - 0.5 && t.right <= r.right + 0.5;
  }, id);

  on('a tab selected by keyboard is scrolled fully into view', 'tabs', {}, async (page) => {
    await mount(page, row(0));
    await page.focus('#m0');
    for (let i = 1; i < 8; i++) {
      await page.keyboard.press('ArrowRight');
      assert.equal(await focused(page), `m${i}`);
      assert.ok(await inside(page, `m${i}`), `m${i} is fully visible`);
    }
  });
  on('a selected tab that is off screen at load is scrolled into view', 'tabs', {}, async (page) => {
    await mount(page, row(7));
    assert.ok(await inside(page, 'm7'));
  });
  on('a selected tab that is disabled falls back to the first enabled tab', 'tabs', {}, async (page) => {
    await mount(page, row(0, [0]));
    assert.equal(await attr(page.locator('#m1'), 'aria-selected'), 'true');
    assert.equal(await attr(page.locator('#m1'), 'tabindex'), '0');
  });
  on('keys with Alt, Ctrl or Meta are left to the browser', 'tabs', {}, async (page) => {
    await mount(page, row(0));
    await page.evaluate(() => { window.__prevented = []; document.addEventListener('keydown', (e) => window.__prevented.push(e.defaultPrevented)); });
    await page.focus('#m0');
    for (const mod of ['Alt', 'Control', 'Meta']) {
      await page.keyboard.down(mod);
      await page.keyboard.press('ArrowRight');
      await page.keyboard.up(mod);
    }
    assert.equal(await focused(page), 'm0');
    assert.ok((await page.evaluate(() => window.__prevented)).every((p) => p === false));
  });
  on('a key handler of the project that calls preventDefault stops the tabs', 'tabs', {}, async (page) => {
    await mount(page, row(0));
    await page.evaluate(() => document.getElementById('m0').addEventListener('keydown', (e) => e.preventDefault()));
    await page.focus('#m0');
    await page.keyboard.press('ArrowRight');
    assert.equal(await focused(page), 'm0');
    assert.equal(await attr(page.locator('#m0'), 'aria-selected'), 'true');
  });
});

for (const [name, opener, id] of [
  ['dialog', 'Open dialog', 'ex-dialog'],
  ['drawer', 'Open drawer (right)', 'ex-drawer-end'],
  ['navigation', 'Menu', 'ex-menu'],
]) describe(`${name}: #${id}`, () => {
  const button = (page) => page.getByRole('button', { name: opener, exact: true });
  const open = async (page) => { await button(page).click(); await visible(page.locator(`#${id}`)); };
  on('opens as a modal with focus inside; Escape closes and returns focus', name, {}, async (page) => {
    await button(page).focus();
    await page.keyboard.press('Enter');
    await visible(page.locator(`#${id}`));
    assert.ok(await page.evaluate((d) => document.getElementById(d).matches(':modal') && document.getElementById(d).contains(document.activeElement), id));
    await page.keyboard.press('Escape');
    await visible(page.locator(`#${id}`), false);
    assert.equal(await focused(page), opener);
  });
  on('close button closes', name, {}, async (page) => {
    await open(page);
    await page.locator(`#${id} [aria-label="Close"]`).click();
    await visible(page.locator(`#${id}`), false);
  });
  on('click on the dimmed area closes, click inside does not', name, { width: 700 }, async (page) => {
    await open(page);
    await page.locator(`#${id} h2`).click();
    assert.ok(await page.locator(`#${id}`).isVisible());
    const box = await page.locator(`#${id}`).boundingBox();
    await page.mouse.click(box.x > 20 ? 5 : 695, 5);
    await visible(page.locator(`#${id}`), false);
  });
});

describe('tooltip', () => {
  on('hidden bubbles take no space at 320px', 'tooltip', { width: 320 }, async (page) => {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
  });
  on('the hidden text still describes its button', 'tooltip', {}, async (page) => {
    const button = page.getByRole('button', { name: 'About contest size', description: 'The size sets how many ranking points an event gives.' });
    assert.equal(await button.count(), 1);
  });
  const tip = (page) => page.locator('#ex-tip-1');
  const trigger = '[aria-describedby="ex-tip-1"]';
  on('shows on focus, Escape hides it, it comes back next time', 'tooltip', {}, async (page) => {
    await page.focus(trigger);
    await visible(tip(page));
    await page.keyboard.press('Escape');
    await visible(tip(page), false);
    await page.locator(trigger).blur();
    await page.focus(trigger);
    await visible(tip(page));
  });
  for (const id of ['ex-tip-1', 'ex-tip-2']) on(`#${id} stays on screen at 360px`, 'tooltip', {}, async (page) => {
    await page.focus(`[aria-describedby="${id}"]`);
    await visible(page.locator(`#${id}`));
    const box = await page.locator(`#${id}`).boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 360, `from ${box.x} to ${box.x + box.width}`);
  });
});

describe('toast', () => {
  const toasts = (page) => page.locator('.isa-toast');
  const show = (page, name) => page.getByRole('button', { name }).click();
  on('success leaves after 6 seconds', 'toast', { clock: true }, async (page) => {
    await show(page, 'Show success');
    await page.mouse.move(0, 0);
    await page.clock.runFor(5000);
    assert.equal(await toasts(page).count(), 1);
    await page.clock.runFor(1500);
    assert.equal(await toasts(page).count(), 0);
  });
  on('stays while hovered', 'toast', { clock: true }, async (page) => {
    await show(page, 'Show info');
    await toasts(page).hover();
    await page.clock.runFor(20000);
    assert.equal(await toasts(page).count(), 1);
  });
  on('stays while focused, after the pointer came and went', 'toast', { clock: true }, async (page) => {
    await show(page, 'Show info');
    await page.focus('.isa-toast__close');
    await toasts(page).hover();
    await page.mouse.move(0, 0);
    await page.clock.runFor(20000);
    assert.equal(await toasts(page).count(), 1);
    await page.evaluate(() => document.activeElement.blur());
    await page.clock.runFor(6500);
    assert.equal(await toasts(page).count(), 0);
  });
  on('stays while hovered, after focus came and went', 'toast', { clock: true }, async (page) => {
    await show(page, 'Show info');
    await toasts(page).hover();
    await page.focus('.isa-toast__close');
    await page.evaluate(() => document.activeElement.blur());
    await page.clock.runFor(20000);
    assert.equal(await toasts(page).count(), 1);
    await page.mouse.move(0, 0);
    await page.clock.runFor(6500);
    assert.equal(await toasts(page).count(), 0);
  });
  on('stacked errors and a very long toast keep every close button reachable at 360px', 'toast', {}, async (page) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.evaluate(async () => {
      const { showToast } = await import('/dist/isa.js');
      for (let i = 1; i <= 10; i++) showToast(`Could not save result ${i}`, { variant: 'danger', title: 'Error' });
    });
    const region = page.locator('.isa-toast-region');
    const box = await region.boundingBox();
    assert.ok(box.y >= 0 && box.y + box.height <= 740, `region from ${box.y} to ${box.y + box.height}`);
    assert.ok(await region.evaluate((el) => el.scrollHeight > el.clientHeight), 'region scrolls');
    for (let i = 0; i < 10; i++) {
      const close = page.locator('.isa-toast__close').nth(i);
      await close.focus();
      const r = await close.evaluate((el) => { const a = el.getBoundingClientRect(); const b = el.closest('.isa-toast-region').getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1; });
      assert.ok(r, `close button ${i + 1} is inside the visible region`);
    }
    await page.evaluate(async () => (await import('/dist/isa.js')).showToast('word '.repeat(600), { variant: 'danger' }));
    const after = await region.boundingBox();
    assert.ok(after.y >= 0 && after.y + after.height <= 740);
  });
  on('closing moves focus to the next toast, then back to the page', 'toast', {}, async (page) => {
    await page.evaluate(async () => { const { showToast } = await import('/dist/isa.js'); showToast('One', { duration: 0 }); showToast('Two', { duration: 0 }); });
    await page.focus('button[data-isa-toast-variant="success"]');
    await page.focus('.isa-toast__close');
    await page.keyboard.press('Enter');
    assert.equal(await toasts(page).count(), 1);
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('isa-toast__close')), true);
    await page.keyboard.press('Enter');
    assert.equal(await toasts(page).count(), 0);
    assert.notEqual(await page.evaluate(() => document.activeElement.tagName), 'BODY');
  });
  on('error is an alert, stays, and closes with its button', 'toast', { clock: true }, async (page) => {
    await show(page, 'Show error (stays until closed)');
    await page.clock.runFor(60000);
    assert.equal(await attr(toasts(page), 'role'), 'alert');
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    assert.equal(await toasts(page).count(), 0);
  });
  on('message is inserted as text, never as HTML', 'toast', {}, async (page) => {
    await page.evaluate(async () => (await import('/dist/isa.js')).showToast('<img src=x onerror=alert(1)>', { title: '<b>t</b>' }));
    assert.equal(await page.locator('.isa-toast__body img, .isa-toast__body b').count(), 0);
  });
});

describe('autocomplete', () => {
  const input = '#ex-ac-country';
  const options = (page) => page.locator('[role="option"]:visible').allTextContents();
  const value = (page) => page.inputValue('input[name="country"]');
  on('typing filters; arrows and Enter pick an option', 'autocomplete', {}, async (page) => {
    await page.fill(input, 'an');
    assert.deepEqual(await options(page), ['France', 'Germany', 'Switzerland']); // every country containing "an"
    await page.keyboard.press('ArrowDown');
    assert.ok(await attr(page.locator(input), 'aria-activedescendant'));
    await page.keyboard.press('Enter');
    assert.equal(await page.inputValue(input), 'France');
    assert.equal(await value(page), 'FRA');
    assert.equal(await attr(page.locator(input), 'aria-expanded'), 'false');
  });
  on('click picks; reopening shows every option', 'autocomplete', {}, async (page) => {
    await page.fill(input, 'bra');
    await page.getByRole('option', { name: 'Brazil' }).click();
    assert.equal(await value(page), 'BRA');
    await page.click(input);
    assert.equal((await options(page)).length, 7);
  });
  on('no match shows the empty message; Escape closes it', 'autocomplete', {}, async (page) => {
    await page.fill(input, 'zzz');
    await visible(page.getByText('No matches'));
    assert.equal(await value(page), '');
    await page.keyboard.press('Escape');
    await visible(page.getByText('No matches'), false);
  });
  on('data-isa-allow-custom keeps typed text', 'autocomplete', {}, async (page) => {
    await page.evaluate(async () => {
      const box = document.querySelector('[data-isa-autocomplete]');
      const copy = box.cloneNode(true); // a fresh element, without the first init's listeners
      delete copy.dataset.isaReady;
      copy.setAttribute('data-isa-allow-custom', '');
      box.replaceWith(copy);
      (await import('/dist/isa.js')).initAutocompletes();
    });
    await page.fill(input, 'Narnia');
    assert.equal(await value(page), 'Narnia');
    await visible(page.getByText('No matches'), false);
  });
});

describe('picker', () => {
  const show = (page) => page.getByRole('button', { name: /^Show/ });
  const disc = (page) => page.getByRole('button', { name: /^Discipline/ });
  on('multiselect: Enter opens, Space checks, Escape closes and the button shows the count', 'picker', {}, async (page) => {
    await show(page).focus();
    await page.keyboard.press('Enter');
    assert.equal(await attr(show(page), 'aria-expanded'), 'true');
    assert.equal(await page.evaluate(() => document.activeElement.value), 'world'); // focus moves to the first option
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await page.keyboard.press('Escape');
    assert.equal(await attr(show(page), 'aria-expanded'), 'false');
    assert.equal(await focused(page), 'ex-show-button');
    assert.equal(await show(page).textContent(), '2 kinds'); // data-isa-count="{n} kinds"
  });
  on('multiselect: clicking option text checks it and keeps the panel open; a click outside closes', 'picker', {}, async (page) => {
    await show(page).click();
    await page.getByText('National records').click();
    assert.equal(await page.isChecked('input[value="national"]'), true);
    assert.equal(await attr(show(page), 'aria-expanded'), 'true');
    assert.equal(await show(page).textContent(), 'National records');
    await page.mouse.click(5, 5);
    assert.equal(await attr(show(page), 'aria-expanded'), 'false');
  });
  on('menu: the button is named by label and choice; arrows pick without closing; Enter closes', 'picker', {}, async (page) => {
    assert.equal(await page.evaluate(() => {
      const b = document.getElementById('ex-disc-button');
      return b.getAttribute('aria-labelledby').split(' ').map((id) => document.getElementById(id).textContent.trim()).join(' ');
    }), 'Discipline Freestyle Highline');
    await disc(page).click();
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.inputValue('input[name="disc"]:checked'), 'speed');
    assert.equal(await attr(disc(page), 'aria-expanded'), 'true');
    await page.keyboard.press('Enter');
    assert.equal(await attr(disc(page), 'aria-expanded'), 'false');
    assert.equal(await disc(page).textContent(), 'Speed Highline');
  });
  on('menu: clicking an option picks it and closes; Tab away closes', 'picker', {}, async (page) => {
    await disc(page).click();
    await page.getByText('Trickline').click();
    assert.equal(await attr(disc(page), 'aria-expanded'), 'false');
    assert.equal(await disc(page).textContent(), 'Trickline');
    await disc(page).click();
    await page.keyboard.press('Tab');
    assert.equal(await attr(disc(page), 'aria-expanded'), 'false');
  });
  on('a disabled picker does not open', 'picker', {}, async (page) => {
    await page.locator('#ex-size-button2').click({ force: true });
    assert.equal(await attr(page.locator('#ex-size-button2'), 'aria-expanded'), 'false');
  });
});

describe('table selection', () => {
  const all = (page) => page.getByRole('checkbox', { name: 'Select all rows' });
  const rows = (page) => page.locator('table[data-isa-select] tbody input').evaluateAll((xs) => xs.map((x) => x.checked));
  const mixed = (page) => all(page).evaluate((e) => e.indeterminate);
  on('the header box shows a mixed state and selects or clears every row', 'table', {}, async (page) => {
    assert.equal(await mixed(page), true); // one row starts checked
    await all(page).click();
    assert.deepEqual(await rows(page), [true, true, true]);
    assert.equal(await mixed(page), false);
    await page.getByRole('checkbox', { name: 'Select Athlete 2' }).click();
    assert.equal(await mixed(page), true);
    await all(page).focus();
    await page.keyboard.press('Space');
    assert.deepEqual(await rows(page), [true, true, true]);
    await page.keyboard.press('Space');
    assert.deepEqual(await rows(page), [false, false, false]);
  });
});

describe('filters', () => {
  on('on phones the Filters button opens and closes the fields', 'filters', {}, async (page) => {
    const toggle = page.getByRole('button', { name: 'Filters', exact: true });
    await visible(page.locator('#ex-f-name'), false);
    await toggle.click();
    assert.equal(await attr(toggle, 'aria-expanded'), 'true');
    await visible(page.locator('#ex-f-name'));
    await toggle.click();
    await visible(page.locator('#ex-f-name'), false);
  });
  on('on wide screens the fields are always shown', 'filters', { width: 1024 }, async (page) => {
    await visible(page.locator('#ex-f-name'));
    await visible(page.locator('.isa-filters__toggle'), false);
  });
});

// The examples have no theme switch, so add one and start it the way a page would.
describe('theme switch', () => {
  const addSwitch = (page) => page.evaluate(async () => {
    document.querySelector('main').insertAdjacentHTML('afterbegin', '<button type="button" data-isa-theme-toggle aria-pressed="false">Dark mode</button>');
    (await import('/dist/isa.js')).initTheme();
  });
  const theme = (page) => page.evaluate(() => document.documentElement.dataset.theme);
  const pressed = (page) => page.getByRole('button', { name: 'Dark mode' }).getAttribute('aria-pressed');
  on('switches, reports its state and is remembered after a reload', 'tabs', {}, async (page) => {
    await addSwitch(page);
    await page.getByRole('button', { name: 'Dark mode' }).click();
    assert.equal(await theme(page), 'dark');
    assert.equal(await pressed(page), 'true');
    await page.reload();
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  });
  on('data-theme="system" follows the device', 'tabs', { theme: 'system', colorScheme: 'dark' }, async (page) => {
    await addSwitch(page);
    assert.equal(await pressed(page), 'true');
  });
});

describe('360px, light and dark', () => {
  for (const name of ['tabs', 'dialog', 'drawer', 'tooltip', 'toast', 'autocomplete', 'picker', 'table', 'filters', 'navigation']) {
    for (const theme of ['light', 'dark']) on(`${name} (${theme}) has no sideways scroll`, name, { theme }, async (page) => {
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
    });
  }
});
