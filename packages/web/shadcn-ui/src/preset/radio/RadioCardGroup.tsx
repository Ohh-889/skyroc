'use client';

import RadioCardGroupUI from '../../components/radio/RadioCardGroup';
import type { RadioCardGroupProps } from '../../components/radio/types';
import { useComponentConfig } from '../config-provider/context';

const RadioCardGroup = (props: RadioCardGroupProps) => {
  const config = useComponentConfig('radio');

  const mergedProps = {
    ...config,
    ...props
  };

  return <RadioCardGroupUI {...mergedProps} />;
};

RadioCardGroup.displayName = 'RadioCardGroup';

export default RadioCardGroup;
