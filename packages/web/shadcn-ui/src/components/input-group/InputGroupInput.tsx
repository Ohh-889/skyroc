import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { inputGroupVariants } from './input-group-variants';
import type { InputGroupInputProps } from './types';

const InputGroupInput = forwardRef<HTMLInputElement, InputGroupInputProps>((props, ref) => {
  const { className, ...rest } = props;

  const { control } = inputGroupVariants();

  const mergedCls = cn(control(), className);

  return (
    <input
      {...rest}
      className={mergedCls}
      data-slot="input-group-control"
      ref={ref}
    />
  );
});

InputGroupInput.displayName = 'InputGroupInput';

export default InputGroupInput;
