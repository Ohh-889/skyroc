'use client';

import { Combobox } from '@skyroc/web-ui';

const frameworks = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Next.js', value: 'nextjs' },
  { label: 'SvelteKit', value: 'sveltekit' },
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'Remix', value: 'remix' },
  { label: 'Astro', value: 'astro' }
];

const ComboboxDemo = () => {
  return (
    <Combobox
      className="max-w-60"
      items={frameworks}
      placeholder="Select framework..."
      searchPlaceholder="Search framework..."
    />
  );
};

export default ComboboxDemo;
