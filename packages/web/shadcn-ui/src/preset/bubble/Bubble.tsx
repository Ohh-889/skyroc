'use client';

import BubbleUI from '../../components/bubble/BubbleUI';
import type { BubbleProps } from '../../components/bubble/types';
import { useComponentConfig } from '../config-provider/context';

const Bubble = (props: BubbleProps) => {
  const config = useComponentConfig('bubble');

  const mergedProps = {
    ...config,
    ...props
  };

  return <BubbleUI {...mergedProps} />;
};

Bubble.displayName = 'Bubble';

export default Bubble;
