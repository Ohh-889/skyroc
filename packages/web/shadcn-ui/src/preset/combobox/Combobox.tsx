'use client';

import { forwardRef } from 'react';
import ComboboxUI from '../../components/combobox/ComboboxUI';
import type { ComboboxProps } from '../../components/combobox/types';
import { useComponentConfig } from '../config-provider/context';

const Combobox = forwardRef<HTMLButtonElement, ComboboxProps>((props, ref) => {
  const config = useComponentConfig('combobox');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <ComboboxUI
      {...mergedProps}
      ref={ref}
    />
  );
});

Combobox.displayName = 'Combobox';

export default Combobox;
