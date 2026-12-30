'use client';

import type { ComponentRef, RefAttributes } from 'react';
import type SelectContent from '../../components/select/SelectContent';
import SelectUI from '../../components/select/SelectUI';
import type { SelectProps } from '../../components/select/types';
import { useComponentConfig } from '../config-provider/context';

const Select = (props: SelectProps & RefAttributes<ComponentRef<typeof SelectContent>>) => {
  const config = useComponentConfig('select');

  const mergedProps = {
    ...config,
    ...props
  };

  return <SelectUI {...mergedProps} />;
};

Select.displayName = 'Select';

export default Select;
