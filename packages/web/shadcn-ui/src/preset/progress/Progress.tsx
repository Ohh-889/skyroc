'use client';

import type { Root } from 'radix-ui/progress';
import type { ComponentRef, RefAttributes } from 'react';
import ProgressUI from '../../components/progress/ProgressUI';
import type { ProgressProps } from '../../components/progress/types';
import { useComponentConfig } from '../config-provider/context';

const Progress = (props: ProgressProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const config = useComponentConfig('progress');

  const mergedProps = {
    ...config,
    ...props
  };

  return <ProgressUI {...mergedProps} />;
};

Progress.displayName = 'Progress';

export default Progress;
