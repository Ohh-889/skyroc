'use client';

import { forwardRef } from 'react';
import EmptyUI from '../../components/empty/EmptyUI';
import type { EmptyProps } from '../../components/empty/types';
import { useComponentConfig } from '../config-provider/context';

const Empty = forwardRef<HTMLDivElement, EmptyProps>((props, ref) => {
  const config = useComponentConfig('empty');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <EmptyUI
      {...mergedProps}
      ref={ref}
    />
  );
});

Empty.displayName = 'Empty';

export default Empty;
