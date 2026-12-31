'use client';

import { InputGroup, InputGroupAddon, InputGroupInput } from '@skyroc/web-ui';
import { Search } from 'lucide-react';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const InputGroupSize = () => {
  return (
    <div className="flex max-w-80 flex-col gap-3">
      {sizes.map(size => (
        <InputGroup
          key={size}
          size={size}
        >
          <InputGroupInput
            aria-label={`Search ${size}`}
            placeholder={size}
          />

          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
      ))}
    </div>
  );
};

export default InputGroupSize;
