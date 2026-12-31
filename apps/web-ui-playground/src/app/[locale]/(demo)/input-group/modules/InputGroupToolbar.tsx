'use client';

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupTextarea } from '@skyroc/web-ui';
import { useState } from 'react';

const MAX_LENGTH = 280;

const InputGroupToolbar = () => {
  const [value, setValue] = useState('');

  return (
    <InputGroup className="max-w-100">
      <InputGroupTextarea
        aria-label="Message"
        maxLength={MAX_LENGTH}
        placeholder="Ask anything..."
        value={value}
        onChange={event => setValue(event.target.value)}
      />

      <InputGroupAddon align="block-end">
        <InputGroupText>
          {value.length} / {MAX_LENGTH}
        </InputGroupText>

        <InputGroupButton
          className="ms-auto"
          color="primary"
          disabled={!value}
          variant="solid"
        >
          Send
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
};

export default InputGroupToolbar;
