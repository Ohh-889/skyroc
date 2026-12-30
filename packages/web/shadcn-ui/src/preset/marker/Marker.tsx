'use client';

import { forwardRef } from 'react';
import MarkerUI from '../../components/marker/MarkerUI';
import type { MarkerProps } from '../../components/marker/types';
import { useComponentConfig } from '../config-provider/context';

const Marker = forwardRef<HTMLDivElement, MarkerProps>((props, ref) => {
  const config = useComponentConfig('marker');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <MarkerUI
      {...mergedProps}
      ref={ref}
    />
  );
});

Marker.displayName = 'Marker';

export default Marker;
