import { cn } from '@skyroc/utils';
import type { RefAttributes } from 'react';
import { dialogVariants } from './dialog-variants';
import type { DialogHeaderProps } from './types';

const DialogHeader = (props: DialogHeaderProps & RefAttributes<HTMLHeadingElement>) => {
  const { className, ref, size, ...rest } = props;

  const { header } = dialogVariants({ size });

  const mergedClass = cn(header(), className);
  return (
    <header
      {...rest}
      className={mergedClass}
      data-slot="dialog-header"
      ref={ref}
    />
  );
};

DialogHeader.displayName = 'DialogHeader';

export default DialogHeader;
