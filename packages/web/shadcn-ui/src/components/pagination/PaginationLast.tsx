import { cn } from '@skyroc/utils';
import { ChevronsRightIcon } from 'lucide-react';
import { isValidElement } from 'react';
import { paginationVariants } from './pagination-variants';
import type { PaginationLastProps } from './types';

const PaginationLast = (props: PaginationLastProps) => {
  const { actionAsSelected, children, className, icon, label, shape, size, variant, ...rest } = props;

  const { navigationButton } = paginationVariants({ size, variant, shape, actionAsSelected });

  const mergedCls = cn(navigationButton(), className);

  return (
    <button
      aria-label="Go to last page"
      className={mergedCls}
      data-selected={actionAsSelected ? '' : undefined}
      data-slot="pagination-last"
      type="button"
      {...rest}
    >
      {children ?? (
        <>
          {isValidElement(label)
            ? label
            : Boolean(label) && <span className="hidden sm:block">{label === true ? 'Last' : label}</span>}
          {icon ?? <ChevronsRightIcon className="rtl:rotate-180" />}
        </>
      )}
    </button>
  );
};

export default PaginationLast;
