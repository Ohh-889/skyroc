import { cn } from '@skyroc/utils';
import { ChevronRight } from 'lucide-react';
import { breadcrumbVariants } from './breadcrumb-variants';
import type { BreadcrumbSeparatorProps } from './types';

const BreadcrumbSeparator = (props: BreadcrumbSeparatorProps) => {
  const { children, className, ref, ...rest } = props;

  const { separator } = breadcrumbVariants();

  const mergedCls = cn(separator(), className);

  return (
    <li
      className={mergedCls}
      data-slot="breadcrumb-separator"
      ref={ref}
      {...rest}
    >
      {children ?? <ChevronRight className="rtl:rotate-180" />}
    </li>
  );
};

BreadcrumbSeparator.displayName = 'BreadcrumbSeparator';

export default BreadcrumbSeparator;
