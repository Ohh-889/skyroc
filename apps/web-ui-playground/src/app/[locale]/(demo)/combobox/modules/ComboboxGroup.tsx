'use client';

import { Combobox } from '@skyroc/web-ui';

const timezones = [
  {
    children: [
      { keywords: ['china', 'beijing'], label: 'Shanghai (GMT+8)', value: 'asia/shanghai' },
      { keywords: ['japan'], label: 'Tokyo (GMT+9)', value: 'asia/tokyo' }
    ],
    label: 'Asia'
  },
  {
    children: [
      { keywords: ['uk', 'england'], label: 'London (GMT+0)', value: 'europe/london' },
      { disabled: true, label: 'Paris (GMT+1)', value: 'europe/paris' }
    ],
    label: 'Europe'
  }
];

const ComboboxGroup = () => {
  return (
    <Combobox
      className="max-w-60"
      empty="No timezone found."
      items={timezones}
      placeholder="Select timezone..."
      searchPlaceholder="Try 'japan'"
    />
  );
};

export default ComboboxGroup;
