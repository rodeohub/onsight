import { TextArea } from '../react/index.js';

export default {
  title: 'Components/TextArea',
  component: TextArea,
  args: { label: 'About your club', name: 'about' },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
};

const longText = [
  'We are a slackline club with about forty members. We meet twice a week in the city park and once a month for a highline weekend in the mountains.',
  'In summer we run free workshops for beginners. In winter we train in a climbing gym.',
  'We would like to join the association so that our members can take part in official competitions and rigging courses.',
  'Contact us at the park on Tuesday evenings.',
].join('\n\n');

export const Default = {};
export const WithHelp = { args: { help: 'A few sentences are enough. We show this on your public profile.' } };
export const Optional = { args: { optional: true } };
export const Error = { args: { error: 'Write at least 20 characters about your club.', defaultValue: 'A club.' } };
export const Disabled = { args: { disabled: true, defaultValue: 'This text is locked while your application is reviewed.' } };
export const Required = { args: { required: true } };
export const WithTooltip = { args: { tooltip: 'Visitors of your club page can read this text.' } };
export const LongLabel = {
  args: { label: 'Describe any injuries or health conditions that the safety team at the event should know about' },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
};
export const LongText = { args: { defaultValue: longText } };
export const DarkMode = {
  args: {
    help: 'A few sentences are enough. We show this on your public profile.',
    error: 'Write at least 20 characters about your club.',
    defaultValue: 'A club.',
  },
  globals: { mode: 'dark' },
};
