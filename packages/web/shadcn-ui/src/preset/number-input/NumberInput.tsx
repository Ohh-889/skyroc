'use client';

import type { RefAttributes } from 'react';
import NumberInputUI from '../../components/number-input/NumberInputUI';
import type { NumberInputProps } from '../../components/number-input/types';
import { useComponentConfig } from '../config-provider/context';

const NumberInput = (props: NumberInputProps & RefAttributes<HTMLInputElement>) => {
  const config = useComponentConfig('numberInput');

  const mergedProps = {
    ...config,
    ...props
  };

  return <NumberInputUI {...mergedProps} />;
};

NumberInput.displayName = 'NumberInput';

export default NumberInput;
