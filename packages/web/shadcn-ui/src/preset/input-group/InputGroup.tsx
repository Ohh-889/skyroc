'use client';

import { forwardRef } from 'react';
import InputGroupUI from '../../components/input-group/InputGroupUI';
import type { InputGroupProps } from '../../components/input-group/types';
import { useComponentConfig } from '../config-provider/context';

const InputGroup = forwardRef<HTMLDivElement, InputGroupProps>((props, ref) => {
  const config = useComponentConfig('inputGroup');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <InputGroupUI
      {...mergedProps}
      ref={ref}
    />
  );
});

InputGroup.displayName = 'InputGroup';

export default InputGroup;
