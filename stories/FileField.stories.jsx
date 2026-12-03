import { expect, userEvent, within } from 'storybook/test';
import { FileField } from '../react/index.js';

export default {
  title: 'Components/FileField',
  component: FileField,
  args: { label: 'Event poster', name: 'poster', accept: 'image/*' },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
};

export const Default = {};
export const WithHelp = { args: { help: 'A JPG or PNG, up to 5 MB.' } };
export const Optional = { args: { optional: true } };
export const Multiple = { args: { label: 'Photos of the rigging', multiple: true, help: 'Up to 10 photos.' } };
export const Error = { args: { label: 'Results file', accept: '.pdf,.csv', error: 'Choose a PDF or CSV file.' } };
export const Disabled = { args: { label: 'Signed waiver', disabled: true } };
export const WithTooltip = { args: { tooltip: 'Shown on the event page and in the calendar.' } };
export const LongLabel = {
  args: { label: 'Scan of the signed insurance certificate for every rigger on the team' },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
};
export const ChosenFile = {
  // The browser shows the file name; the field stays one line on a phone.
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Event poster');
    await userEvent.upload(input, new File(['x'], 'a-rather-long-poster-file-name-for-the-swiss-highline-open-2027.png', { type: 'image/png' }));
    await expect(input.files).toHaveLength(1);
  },
};
export const DarkMode = { args: { help: 'A JPG or PNG, up to 5 MB.', error: 'The file is larger than 5 MB.' }, globals: { theme: 'dark' } };
