'use client';

import type { RefAttributes } from 'react';
import ComboboxUI from '../../components/combobox/ComboboxUI';
import type { ComboboxProps } from '../../components/combobox/types';
import { useComponentConfig } from '../config-provider/context';

const Combobox = (props: ComboboxProps & RefAttributes<HTMLButtonElement>) => {
  const config = useComponentConfig('combobox');

  const mergedProps = {
    ...config,
    ...props
  };

  return <ComboboxUI {...mergedProps} />;
};

Combobox.displayName = 'Combobox';

export default Combobox;
