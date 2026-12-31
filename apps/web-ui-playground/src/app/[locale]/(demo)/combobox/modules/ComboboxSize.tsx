'use client';

import { Combobox } from '@skyroc/web-ui';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const frameworks = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Astro', value: 'astro' }
];

const ComboboxSize = () => {
  return (
    <div className="flex max-w-60 flex-col gap-3">
      {sizes.map(size => (
        <Combobox
          defaultValue="react"
          items={frameworks}
          key={size}
          size={size}
        />
      ))}
    </div>
  );
};

export default ComboboxSize;
