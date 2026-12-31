'use client';

import { InputGroup, InputGroupAddon, InputGroupInput } from '@skyroc/web-ui';
import { Mail, Search } from 'lucide-react';

const InputGroupIcon = () => {
  return (
    <div className="flex max-w-80 flex-col gap-3">
      <InputGroup>
        <InputGroupInput
          aria-label="Search"
          placeholder="Search..."
        />

        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput
          aria-label="Email"
          placeholder="Enter your email"
          type="email"
        />

        <InputGroupAddon align="inline-end">
          <Mail />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
};

export default InputGroupIcon;
