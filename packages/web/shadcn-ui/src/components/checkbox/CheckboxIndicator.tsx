import { cn } from '@skyroc/utils';
import { Indicator } from 'radix-ui/checkbox';
import type { ComponentRef, RefAttributes } from 'react';
import { checkboxVariants } from './checkbox-variants';
import type { CheckboxIndicatorProps } from './types';

const CheckboxIndicator = (props: CheckboxIndicatorProps & RefAttributes<ComponentRef<typeof Indicator>>) => {
  const { className, ref, ...rest } = props;

  const { indicator } = checkboxVariants();

  const mergedCls = cn(indicator(), className);

  return (
    <Indicator
      className={mergedCls}
      data-slot="checkbox-indicator"
      {...rest}
      ref={ref}
    />
  );
};

CheckboxIndicator.displayName = 'CheckboxIndicator';

export default CheckboxIndicator;
