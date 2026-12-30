'use client';

import ButtonUI from '../../components/button/ButtonUI';
import type { ButtonProps } from '../../components/button/types';
import { useComponentConfig } from '../config-provider/context';

const Button = (props: ButtonProps) => {
  const config = useComponentConfig('button');

  const mergedProps = {
    ...config,
    ...props
  };

  return <ButtonUI {...mergedProps} />;
};

Button.displayName = 'Button';

export default Button;
