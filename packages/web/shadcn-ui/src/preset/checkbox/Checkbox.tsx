'use client';

import type { RefAttributes } from 'react';
import CheckboxUI from '../../components/checkbox/CheckboxUI';
import type { CheckboxProps } from '../../components/checkbox/types';
import { useComponentConfig } from '../config-provider/context';

const Checkbox = (props: CheckboxProps & RefAttributes<HTMLDivElement>) => {
  const config = useComponentConfig('checkbox');

  const mergedProps = {
    ...config,
    ...props
  };

  return <CheckboxUI {...mergedProps} />;
};

Checkbox.displayName = 'Checkbox';

export default Checkbox;
