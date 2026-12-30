'use client';

import type { ComponentRef, RefAttributes } from 'react';
import AspectRatioUI from '../../components/aspect-ratio/AspectRatioUI';
import type { AspectRatioProps } from '../../components/aspect-ratio/types';
import { useComponentConfig } from '../config-provider/context';

const AspectRatio = (props: AspectRatioProps & RefAttributes<ComponentRef<typeof AspectRatioUI>>) => {
  const config = useComponentConfig('aspectRatio');

  const mergedProps = {
    ...config,
    ...props
  };

  return <AspectRatioUI {...mergedProps} />;
};

AspectRatio.displayName = 'AspectRatio';

export default AspectRatio;
