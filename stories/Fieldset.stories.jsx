import { expect, within } from 'storybook/test';
import { Checkbox, Fieldset, Radio } from '../react/index.js';

const disciplines = [
  { value: 'freestyle', label: 'Freestyle Highline' },
  { value: 'speed', label: 'Speed Highline' },
  { value: 'trickline', label: 'Trickline' },
];

const checkboxes = (name, checked = []) =>
  disciplines.map((d) => <Checkbox key={d.value} name={name} value={d.value} label={d.label} defaultChecked={checked.includes(d.value)} />);
const radios = (name, selected) =>
  ['Women', 'Men', 'Open'].map((label) => <Radio key={label} name={name} value={label.toLowerCase()} label={label} defaultChecked={label === selected} />);

export default {
  title: 'Components/Fieldset',
  component: Fieldset,
  // `name` is per story, so radio groups never share a selection.
  args: { legend: 'Disciplines', children: checkboxes('disciplines') },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
};

const group = (canvasElement, name) => within(canvasElement).getByRole('group', { name });

export const WithLegend = {
  play: async ({ canvasElement }) => {
    await expect(group(canvasElement, 'Disciplines')).toBeVisible();
  },
};
export const WithHelp = {
  args: { help: 'Choose every discipline you want to compete in.', children: checkboxes('disciplines-help') },
  play: async ({ canvasElement }) => {
    await expect(group(canvasElement, 'Disciplines')).toHaveAccessibleDescription('Choose every discipline you want to compete in.');
  },
};
export const Error = {
  args: { help: 'Choose every discipline you want to compete in.', error: 'Choose at least one discipline.', children: checkboxes('disciplines-error') },
  play: async ({ canvasElement }) => {
    await expect(group(canvasElement, 'Disciplines')).toHaveAccessibleDescription(
      'Choose every discipline you want to compete in. Choose at least one discipline.',
    );
  },
};
export const Optional = {
  args: { legend: 'Other interests', optional: true, children: checkboxes('interests') },
  play: async ({ canvasElement }) => {
    // The testing library drops the space before "(optional)" when it computes the name; browsers keep it.
    await expect(group(canvasElement, /^Other interests ?\(optional\)$/)).toBeVisible();
  },
};
export const WithTooltip = {
  args: { tooltip: 'Each discipline has its own ranking.', children: checkboxes('disciplines-tooltip') },
  play: async ({ canvasElement }) => {
    // The info button sits inside the legend but is not part of the group name.
    const fieldset = group(canvasElement, 'Disciplines');
    await expect(fieldset).toHaveAccessibleName('Disciplines');
    await expect(fieldset).toHaveAttribute('aria-labelledby');
    await expect(within(fieldset).getByRole('button', { name: 'About Disciplines' })).toBeEnabled();
  },
};
export const Disabled = {
  args: { disabled: true, children: checkboxes('disciplines-disabled', ['speed']) },
  play: async ({ canvasElement }) => {
    const boxes = within(canvasElement).getAllByRole('checkbox');
    await expect(boxes).toHaveLength(disciplines.length);
    // `disabled` on the fieldset disables the controls inside it natively.
    for (const box of boxes) {
      await expect(box).toBeDisabled();
      await expect(box.matches(':disabled')).toBe(true);
    }
  },
};
export const DisabledWithTooltip = {
  args: { disabled: true, optional: true, tooltip: 'Each discipline has its own ranking.', children: checkboxes('disciplines-disabled-tooltip', ['speed']) },
  play: async ({ canvasElement }) => {
    const fieldset = group(canvasElement, /^Disciplines/);
    // The first legend is outside the disabled fieldset's reach, so the info button keeps working.
    await expect(within(fieldset).getByRole('button', { name: 'About Disciplines' })).toBeEnabled();
    for (const box of within(fieldset).getAllByRole('checkbox')) await expect(box).toBeDisabled();
  },
};
export const LongLegend = {
  args: {
    legend: 'Which disciplines would you like to compete in at the European Slackline Championships next season?',
    help: 'You can change your choice until registration closes.',
    children: checkboxes('disciplines-long'),
  },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
};
export const LongLegendWithTooltip = {
  args: { ...LongLegend.args, tooltip: 'Each discipline has its own ranking.', children: checkboxes('disciplines-long-tooltip') },
  decorators: LongLegend.decorators,
};
export const WithCheckboxes = {
  args: { children: checkboxes('disciplines-checkboxes', ['freestyle', 'trickline']) },
  play: async ({ canvasElement }) => {
    await expect(within(group(canvasElement, 'Disciplines')).getAllByRole('checkbox')).toHaveLength(disciplines.length);
  },
};
export const WithRadios = {
  args: { legend: 'Category', children: radios('fieldset-category', 'Women') },
  play: async ({ canvasElement }) => {
    await expect(within(group(canvasElement, 'Category')).getAllByRole('radio')).toHaveLength(3);
  },
};
export const DarkMode = {
  args: { help: 'Choose every discipline you want to compete in.', error: 'Choose at least one discipline.', children: checkboxes('disciplines-dark') },
  globals: { mode: 'dark' },
};
export const WithOwnDescribedBy = {
  args: {
    id: 'own-described',
    help: 'Choose every discipline you want to compete in.',
    error: 'Choose at least one discipline.',
    'aria-describedby': 'project-note',
    children: checkboxes('disciplines-own'),
  },
  decorators: [(Story) => (<><p id="project-note">Rankings use your first choice.</p><Story /></>)],
  play: async ({ canvasElement }) => {
    const fieldset = group(canvasElement, 'Disciplines');
    await expect(fieldset).toHaveAttribute('aria-describedby', 'project-note own-described-help own-described-error');
    await expect(fieldset).toHaveAccessibleDescription(
      'Rankings use your first choice. Choose every discipline you want to compete in. Choose at least one discipline.',
    );
  },
};
export const OwnDescribedByAlone = {
  args: { id: 'own-alone', 'aria-describedby': 'project-note-alone', children: checkboxes('disciplines-alone') },
  decorators: [(Story) => (<><p id="project-note-alone">Rankings use your first choice.</p><Story /></>)],
  play: async ({ canvasElement }) => {
    const fieldset = group(canvasElement, 'Disciplines');
    await expect(fieldset).toHaveAttribute('aria-describedby', 'project-note-alone');
    await expect(fieldset).toHaveAccessibleDescription('Rankings use your first choice.');
  },
};
