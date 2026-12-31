'use client';

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@skyroc/web-ui';
import { Search } from 'lucide-react';

const InputGroupWithButton = () => {
  return (
    <InputGroup className="max-w-80">
      <InputGroupInput
        aria-label="Search"
        placeholder="Type to search..."
      />

      <InputGroupAddon>
        <Search />
      </InputGroupAddon>

      <InputGroupAddon align="inline-end">
        <InputGroupButton>Search</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
};

export default InputGroupWithButton;
