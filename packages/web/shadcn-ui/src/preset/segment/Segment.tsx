'use client';

import type { Root } from 'radix-ui/tabs';
import type { ComponentRef, RefAttributes } from 'react';
import SegmentUI from '../../components/segment/SegmentUI';
import type { SegmentOptionData, SegmentProps } from '../../components/segment/types';
import { useComponentConfig } from '../config-provider/context';

const Segment = (props: SegmentProps<SegmentOptionData> & RefAttributes<ComponentRef<typeof Root>>) => {
  const config = useComponentConfig('segment');

  const mergedProps = {
    ...config,
    ...props
  };

  return <SegmentUI {...mergedProps} />;
};

Segment.displayName = 'Segment';

export default Segment;
