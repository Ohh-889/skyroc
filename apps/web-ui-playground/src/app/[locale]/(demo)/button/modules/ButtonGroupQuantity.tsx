'use client';

import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText, Input } from '@skyroc/web-ui';
import { Minus, Plus } from 'lucide-react';
import { useId, useRef } from 'react';

const ButtonGroupQuantity = () => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <ButtonGroup aria-label="调整数量">
      <ButtonGroup
        aria-label="输入数量"
        className="w-32"
      >
        <ButtonGroupText asChild>
          <label htmlFor={inputId}>数量</label>
        </ButtonGroupText>
        <Input
          defaultValue={1}
          id={inputId}
          min={1}
          ref={inputRef}
          type="number"
        />
      </ButtonGroup>

      <ButtonGroup aria-label="增减数量">
        <Button
          aria-label="减少数量"
          color="secondary"
          shape="square"
          onClick={() => inputRef.current?.stepDown()}
        >
          <Minus className="size-4" />
        </Button>
        <ButtonGroupSeparator />
        <Button
          aria-label="增加数量"
          color="secondary"
          shape="square"
          onClick={() => inputRef.current?.stepUp()}
        >
          <Plus className="size-4" />
        </Button>
      </ButtonGroup>
    </ButtonGroup>
  );
};

export default ButtonGroupQuantity;
