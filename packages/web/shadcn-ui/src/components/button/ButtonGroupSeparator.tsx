import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { DividerRoot } from '../divider';
import type { ButtonGroupSeparatorProps } from './types';

const ButtonGroupSeparator = forwardRef<HTMLDivElement, ButtonGroupSeparatorProps>((props, ref) => {
  const { className, decorative = true, orientation = 'vertical', ...rest } = props;

  return (
    <DividerRoot
      {...rest}
      className={cn('h-auto w-auto self-stretch', className)}
      data-slot="button-group-separator"
      decorative={decorative}
      orientation={orientation}
      ref={ref}
    />
  );
});

ButtonGroupSeparator.displayName = 'ButtonGroupSeparator';

export default ButtonGroupSeparator;
