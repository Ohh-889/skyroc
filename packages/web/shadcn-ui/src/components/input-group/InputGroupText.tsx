import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { inputGroupVariants } from './input-group-variants';
import type { InputGroupTextProps } from './types';

const InputGroupText = forwardRef<HTMLSpanElement, InputGroupTextProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { text } = inputGroupVariants({ size });

  const mergedCls = cn(text(), className);

  return (
    <span
      {...rest}
      className={mergedCls}
      data-slot="input-group-text"
      ref={ref}
    />
  );
});

InputGroupText.displayName = 'InputGroupText';

export default InputGroupText;
