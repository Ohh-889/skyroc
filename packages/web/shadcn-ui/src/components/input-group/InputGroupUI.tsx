import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { inputGroupVariants } from './input-group-variants';
import type { InputGroupProps } from './types';

const InputGroupUI = forwardRef<HTMLDivElement, InputGroupProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { root } = inputGroupVariants({ size });

  const mergedCls = cn(root(), className);

  return (
    <div
      role="group"
      {...rest}
      className={mergedCls}
      data-size={size}
      data-slot="input-group"
      ref={ref}
    />
  );
});

InputGroupUI.displayName = 'InputGroupUI';

export default InputGroupUI;
