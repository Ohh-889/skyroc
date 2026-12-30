'use client';

import type { RefAttributes } from 'react';
import SpinnerUI from '../../components/spinner/SpinnerUI';
import type { SpinnerProps } from '../../components/spinner/types';
import { useComponentConfig } from '../config-provider/context';

const Spinner = (props: SpinnerProps & RefAttributes<SVGSVGElement>) => {
  const config = useComponentConfig('spinner');

  const mergedProps = {
    ...config,
    ...props
  };

  return <SpinnerUI {...mergedProps} />;
};

Spinner.displayName = 'Spinner';

export default Spinner;
