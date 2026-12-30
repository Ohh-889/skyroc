'use client';

import EmptyUI from '../../components/empty/EmptyUI';
import type { EmptyProps } from '../../components/empty/types';
import { useComponentConfig } from '../config-provider/context';

const Empty = (props: EmptyProps) => {
  const config = useComponentConfig('empty');

  const mergedProps = {
    ...config,
    ...props
  };

  return <EmptyUI {...mergedProps} />;
};

Empty.displayName = 'Empty';

export default Empty;
