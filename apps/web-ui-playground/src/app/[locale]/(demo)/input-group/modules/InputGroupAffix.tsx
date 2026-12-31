'use client';

import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@skyroc/web-ui';

const InputGroupAffix = () => {
  return (
    <div className="flex max-w-80 flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>

        <InputGroupInput
          aria-label="Website"
          placeholder="example"
        />

        <InputGroupAddon align="inline-end">
          <InputGroupText>.com</InputGroupText>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>

        <InputGroupInput
          aria-label="Amount"
          placeholder="0.00"
        />

        <InputGroupAddon align="inline-end">
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
};

export default InputGroupAffix;
