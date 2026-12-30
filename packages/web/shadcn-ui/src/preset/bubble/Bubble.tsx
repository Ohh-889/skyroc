'use client';

import { forwardRef } from 'react';
import BubbleUI from '../../components/bubble/BubbleUI';
import type { BubbleProps } from '../../components/bubble/types';
import { useComponentConfig } from '../config-provider/context';

const Bubble = forwardRef<HTMLDivElement, BubbleProps>((props, ref) => {
  const config = useComponentConfig('bubble');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <BubbleUI
      {...mergedProps}
      ref={ref}
    />
  );
});

Bubble.displayName = 'Bubble';

export default Bubble;
