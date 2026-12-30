'use client';

import { forwardRef } from 'react';
import SpinnerUI from '../../components/spinner/SpinnerUI';
import type { SpinnerProps } from '../../components/spinner/types';
import { useComponentConfig } from '../config-provider/context';

const Spinner = forwardRef<SVGSVGElement, SpinnerProps>((props, ref) => {
  const config = useComponentConfig('spinner');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <SpinnerUI
      {...mergedProps}
      ref={ref}
    />
  );
});

Spinner.displayName = 'Spinner';

export default Spinner;
