import { cn } from '@skyroc/utils';
import type { RefAttributes } from 'react';
import { DividerRoot } from '../divider';
import type { ButtonGroupSeparatorProps } from './types';

const ButtonGroupSeparator = (props: ButtonGroupSeparatorProps & RefAttributes<HTMLDivElement>) => {
  const { className, decorative = true, orientation = 'vertical', ref, ...rest } = props;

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
};

ButtonGroupSeparator.displayName = 'ButtonGroupSeparator';

export default ButtonGroupSeparator;
