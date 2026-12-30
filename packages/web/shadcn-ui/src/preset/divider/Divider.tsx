'use client';

import type { ComponentRef, RefAttributes } from 'react';
import DividerUI from '../../components/divider/DividerUI';
import type { DividerProps } from '../../components/divider/types';
import { useComponentConfig } from '../config-provider/context';

const Divider = (props: DividerProps & RefAttributes<ComponentRef<typeof DividerUI>>) => {
  const config = useComponentConfig('divider');

  const mergedProps = {
    ...config,
    ...props
  };

  return <DividerUI {...mergedProps} />;
};

Divider.displayName = 'Divider';

export default Divider;
