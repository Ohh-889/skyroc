'use client';

import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/aspect-ratio';
import React from 'react';
import type { AspectRatioProps } from './types';

const AspectRatioUI = React.forwardRef<HTMLDivElement, AspectRatioProps>((props, ref) => {
  const { className, ...rest } = props;

  const mergedCls = cn(className);

  return (
    <Root
      className={mergedCls}
      data-slot="aspect-ratio"
      {...rest}
      ref={ref}
    />
  );
});

AspectRatioUI.displayName = 'AspectRatioUI';

export default AspectRatioUI;
