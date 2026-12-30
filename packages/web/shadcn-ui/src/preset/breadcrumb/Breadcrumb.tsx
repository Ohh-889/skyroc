'use client';

import type { RefAttributes } from 'react';
import BreadcrumbUI from '../../components/breadcrumb/BreadcrumbUI';
import type { BreadcrumbItem, BreadcrumbProps } from '../../components/breadcrumb/types';
import { useComponentConfig } from '../config-provider/context';

const Breadcrumb = <T extends BreadcrumbItem>(props: BreadcrumbProps<T> & RefAttributes<HTMLElement>) => {
  const config = useComponentConfig('breadcrumb');

  const mergedProps = {
    ...config,
    ...props
  } as BreadcrumbProps<T> & RefAttributes<HTMLElement>;

  return <BreadcrumbUI<T> {...mergedProps} />;
};

Breadcrumb.displayName = 'Breadcrumb';

export default Breadcrumb;
