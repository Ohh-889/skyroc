import { cn } from '@skyroc/utils';
import { Switch } from 'radix-ui/switch';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { switchVariants } from './switch-variants';
import type { SwitchRootProps } from './types';

const SwitchRoot = forwardRef<ComponentRef<typeof Switch>, SwitchRootProps>((props, ref) => {
  const { className, color, shape, size, ...rest } = props;

  const { root } = switchVariants({ color, shape, size });

  const mergedCls = cn(root(), className);

  return (
    <Switch
      className={mergedCls}
      ref={ref}
      {...rest}
    />
  );
});

SwitchRoot.displayName = 'SwitchRoot';

export default SwitchRoot;
