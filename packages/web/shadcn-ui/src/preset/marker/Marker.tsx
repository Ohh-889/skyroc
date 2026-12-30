'use client';

import MarkerUI from '../../components/marker/MarkerUI';
import type { MarkerProps } from '../../components/marker/types';
import { useComponentConfig } from '../config-provider/context';

const Marker = (props: MarkerProps) => {
  const config = useComponentConfig('marker');

  const mergedProps = {
    ...config,
    ...props
  };

  return <MarkerUI {...mergedProps} />;
};

Marker.displayName = 'Marker';

export default Marker;
