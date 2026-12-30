'use client';

import RadioGroupUI from '../../components/radio/RadioGroup';
import type { RadioGroupProps } from '../../components/radio/types';
import { useComponentConfig } from '../config-provider/context';

const RadioGroup = (props: RadioGroupProps) => {
  const config = useComponentConfig('radio');

  const mergedProps = {
    ...config,
    ...props
  };

  return <RadioGroupUI {...mergedProps} />;
};

RadioGroup.displayName = 'RadioGroup';

export default RadioGroup;
