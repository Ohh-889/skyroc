'use client';

import PaginationUI from '../../components/pagination/PaginationUI';
import type { PaginationProps } from '../../components/pagination/types';
import { useComponentConfig } from '../config-provider/context';

const Pagination = (props: PaginationProps) => {
  const config = useComponentConfig('pagination');

  const mergedProps = {
    ...config,
    ...props
  };

  return <PaginationUI {...mergedProps} />;
};

Pagination.displayName = 'Pagination';

export default Pagination;
