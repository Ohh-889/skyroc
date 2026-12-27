import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { inputGroupVariants } from './input-group-variants';
import type { InputGroupTextareaProps } from './types';

const InputGroupTextarea = forwardRef<HTMLTextAreaElement, InputGroupTextareaProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { control, textarea } = inputGroupVariants({ size });

  const mergedCls = cn(control(), textarea(), className);

  return (
    <textarea
      {...rest}
      className={mergedCls}
      data-slot="input-group-control"
      ref={ref}
    />
  );
});

InputGroupTextarea.displayName = 'InputGroupTextarea';

export default InputGroupTextarea;
