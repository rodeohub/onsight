import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const tokens = JSON.parse(readFileSync('dist/tokens.json', 'utf8'));
const css = readFileSync('dist/tokens.css', 'utf8');
const aliases = [
  ...['red', 'green', 'blue', 'teal', 'orange', 'yellow', 'pink', 'violet', 'purple']
    .flatMap((hue) => [
      [`color.category-hue.${hue}.light`, `color.category-hue.${hue}.tint`],
      [`color.category-hue.${hue}.dark`, `color.category-hue.${hue}.shade`],
    ]),
  ['color.brand.red', 'color.identity.red'],
  ['color.brand.green', 'color.identity.green'],
  ['color.brand.gray', 'color.identity.gray'],
  ['color.category.brand-fg', 'color.category.isa-fg'],
  ['color.category.brand-bg', 'color.category.isa-bg'],
];

for (const [deprecated, current] of aliases) {
  const cssName = `--isa-color-${deprecated.replace(/^color\./, '').replaceAll('.', '-')}`;
  assert.ok(css.includes(`${cssName}:`), `${cssName} must remain available as a CSS variable`);
  for (const mode of ['light', 'dark']) {
    assert.equal(tokens[deprecated][mode], tokens[current][mode], `${deprecated} must match ${current} in ${mode} mode`);
  }
}

const fixture = mkdtempSync(join(process.cwd(), '.audit-test-'));
try {
  writeFileSync(join(fixture, 'legacy.css'), '.old { color: var(--isa-color-brand-green); background: var(--isa-color-category-hue-red-light); }');
  writeFileSync(join(fixture, 'legacy.html'), '<span class="bg-brand-red text-category-brand-fg"></span>');
  const output = execFileSync(process.execPath, [resolve('scripts/audit.mjs'), fixture], { encoding: 'utf8' });
  assert.match(output, /deprecated color token: --isa-color-brand-green/);
  assert.match(output, /deprecated color token: --isa-color-category-hue-red-light/);
  assert.match(output, /deprecated color utility: bg-brand-red/);
  assert.match(output, /deprecated color utility: text-category-brand-fg/);
  assert.equal((output.match(/deprecated color (?:token|utility):/g) ?? []).length, 4);
  console.log('Audit: deprecated color aliases preserve values and warn without errors.');
} finally {
  rmSync(fixture, { recursive: true, force: true });
}
