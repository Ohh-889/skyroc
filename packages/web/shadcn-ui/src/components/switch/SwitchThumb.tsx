import { cn } from '@skyroc/utils';
import { Thumb } from 'radix-ui/switch';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { switchVariants } from './switch-variants';
import type { SwitchThumbProps } from './types';

const SwitchThumb = forwardRef<ComponentRef<typeof Thumb>, SwitchThumbProps>((props, ref) => {
  const { className, shape, size, ...rest } = props;

  const { thumb } = switchVariants({ shape, size });

  const mergedCls = cn(thumb(), className);

  return (
    <Thumb
      className={mergedCls}
      data-slot="switch-thumb"
      ref={ref}
      {...rest}
    />
  );
});

SwitchThumb.displayName = 'SwitchThumb';

export default SwitchThumb;
