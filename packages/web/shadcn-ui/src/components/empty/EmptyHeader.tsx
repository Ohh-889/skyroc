import { cn } from '@skyroc/utils';
import { emptyVariants } from './empty-variants';
import type { EmptyHeaderProps } from './types';

const EmptyHeader = (props: EmptyHeaderProps) => {
  const { className, ref, size, ...rest } = props;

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
};

EmptyHeader.displayName = 'EmptyHeader';

export default EmptyHeader;
