import { cn } from '@skyroc/utils';
import { Thumb } from 'radix-ui/switch';
import type { ComponentRef, RefAttributes } from 'react';
import { switchVariants } from './switch-variants';
import type { SwitchThumbProps } from './types';

const SwitchThumb = (props: SwitchThumbProps & RefAttributes<ComponentRef<typeof Thumb>>) => {
  const { className, ref, shape, size, ...rest } = props;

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
};

SwitchThumb.displayName = 'SwitchThumb';

export default SwitchThumb;
