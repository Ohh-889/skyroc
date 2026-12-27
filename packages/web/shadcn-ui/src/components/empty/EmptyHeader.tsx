import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { emptyVariants } from './empty-variants';
import type { EmptyHeaderProps } from './types';

const EmptyHeader = forwardRef<HTMLDivElement, EmptyHeaderProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { header } = emptyVariants({ size });

  const mergedCls = cn(header(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="empty-header"
      ref={ref}
    />
  );
});

EmptyHeader.displayName = 'EmptyHeader';

export default EmptyHeader;
