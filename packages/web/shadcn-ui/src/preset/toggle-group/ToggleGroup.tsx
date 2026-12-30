'use client';

import ToggleGroupUI from '../../components/toggle-group/ToggleGroup';
import type { ToggleGroupProps } from '../../components/toggle-group/types';
import { useComponentConfig } from '../config-provider/context';

const ToggleGroup = (props: ToggleGroupProps) => {
  const config = useComponentConfig('toggleGroup');

  const mergedProps = {
    ...config,
    ...props
  };

  return <ToggleGroupUI {...mergedProps} />;
};

ToggleGroup.displayName = 'ToggleGroup';

export default ToggleGroup;
