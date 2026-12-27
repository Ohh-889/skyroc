import { cn } from '@skyroc/utils';
import { Ellipsis } from 'lucide-react';
import { forwardRef } from 'react';
import { breadcrumbVariants } from './breadcrumb-variants';
import type { BreadcrumbEllipsisProps } from './types';

const BreadcrumbEllipsis = forwardRef<HTMLButtonElement, BreadcrumbEllipsisProps>((props, ref) => {
  const { children, className, ...rest } = props;

  const { ellipsis } = breadcrumbVariants();

  const mergedCls = cn(ellipsis(), className);

  return (
    <button
      className={mergedCls}
      data-slot="breadcrumb-ellipsis"
      ref={ref}
      type="button"
      {...rest}
    >
      {children || <Ellipsis />}
      <span className="sr-only">More</span>
    </button>
  );
});

BreadcrumbEllipsis.displayName = 'BreadcrumbEllipsis';

export default BreadcrumbEllipsis;
