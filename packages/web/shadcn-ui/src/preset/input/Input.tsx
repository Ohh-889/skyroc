'use client';

import InputUI from '../../components/input/InputUI';
import type { InputProps } from '../../components/input/types';
import { useComponentConfig } from '../config-provider/context';

const Input = (props: InputProps) => {
  const config = useComponentConfig('input');

  const mergedProps = {
    ...config,
    ...props
  };

  return <InputUI {...mergedProps} />;
};

Input.displayName = 'Input';

export default Input;
