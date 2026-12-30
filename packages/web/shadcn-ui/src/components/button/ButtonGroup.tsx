import { cn } from '@skyroc/utils';
import type { RefAttributes } from 'react';
import { buttonGroupVariants } from './button-group-variants';
import type { ButtonGroupProps } from './types';

const ButtonGroup = (props: ButtonGroupProps & RefAttributes<HTMLDivElement>) => {
  const { children, className, orientation = 'horizontal', ref, size: _, ...rest } = props;

  const mergedCls = cn(buttonGroupVariants({ orientation }), className);

  return (
    <div
      className={mergedCls}
      data-orientation={orientation}
      data-slot="button-group"
      role="group"
      {...rest}
      ref={ref}
    >
      {children}
    </div>
  );
};

ButtonGroup.displayName = 'ButtonGroup';

export default ButtonGroup;
