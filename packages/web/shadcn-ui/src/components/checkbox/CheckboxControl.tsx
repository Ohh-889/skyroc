import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/checkbox';
import type { ComponentRef, RefAttributes } from 'react';
import { checkboxVariants } from './checkbox-variants';
import type { CheckboxControlProps } from './types';

const CheckboxControl = (props: CheckboxControlProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const { className, color, ref, shape, size, ...rest } = props;

  const { control } = checkboxVariants({ color, shape, size });

  const mergedCls = cn(control(), className);

  return (
    <Root
      className={mergedCls}
      data-slot="checkbox-control"
      {...rest}
      ref={ref}
    />
  );
};

CheckboxControl.displayName = 'CheckboxControl';

export default CheckboxControl;
