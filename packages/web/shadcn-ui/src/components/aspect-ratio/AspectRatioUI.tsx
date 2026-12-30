'use client';

import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/aspect-ratio';
import type { RefAttributes } from 'react';
import type { AspectRatioProps } from './types';

const AspectRatioUI = (props: AspectRatioProps & RefAttributes<HTMLDivElement>) => {
  const { className, ref, ...rest } = props;

  const mergedCls = cn(className);

  return (
    <Root
      className={mergedCls}
      data-slot="aspect-ratio"
      {...rest}
      ref={ref}
    />
  );
};

AspectRatioUI.displayName = 'AspectRatioUI';

export default AspectRatioUI;
