'use client';

import { Button, Combobox } from '@skyroc/web-ui';
import { useState } from 'react';

const frameworks = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Astro', value: 'astro' }
];

const ComboboxControlled = () => {
  const [value, setValue] = useState('react');

  return (
    <div className="flex max-w-60 flex-col items-start gap-3">
      <Combobox
        items={frameworks}
        value={value}
        onValueChange={setValue}
      />

      <span className="text-muted-foreground text-sm">Value: {value || 'none'}</span>

      <Button
        size="sm"
        variant="plain"
        onClick={() => setValue('')}
      >
        Clear
      </Button>
    </div>
  );
};

export default ComboboxControlled;
