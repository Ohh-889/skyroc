import { cn } from '@skyroc/utils';
import { ChevronLeftIcon } from 'lucide-react';
import { isValidElement } from 'react';
import { paginationVariants } from './pagination-variants';
import type { PaginationPreviousProps } from './types';

const PaginationPrevious = (props: PaginationPreviousProps) => {
  const { actionAsSelected, children, className, icon, label, shape, size, variant, ...rest } = props;

  const { navigationButton } = paginationVariants({ size, variant, shape, actionAsSelected });
  const mergedCls = cn(navigationButton(), className);

  return (
    <button
      aria-label="Go to previous page"
      className={mergedCls}
      data-selected={actionAsSelected ? '' : undefined}
      data-slot="pagination-previous"
      type="button"
      {...rest}
    >
      {children ?? (
        <>
          {icon ?? <ChevronLeftIcon className="rtl:rotate-180" />}
          {isValidElement(label)
            ? label
            : Boolean(label) && <span className="hidden sm:block">{label === true ? 'Previous' : label}</span>}
        </>
      )}
    </button>
  );
};

PaginationPrevious.displayName = 'PaginationPrevious';

export default PaginationPrevious;
