'use client';

import InputGroupUI from '../../components/input-group/InputGroupUI';
import type { InputGroupProps } from '../../components/input-group/types';
import { useComponentConfig } from '../config-provider/context';

const InputGroup = (props: InputGroupProps) => {
  const config = useComponentConfig('inputGroup');

  const mergedProps = {
    ...config,
    ...props
  };

  return <InputGroupUI {...mergedProps} />;
};

InputGroup.displayName = 'InputGroup';

export default InputGroup;
