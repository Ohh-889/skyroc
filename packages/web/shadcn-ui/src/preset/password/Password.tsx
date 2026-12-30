'use client';

import PasswordUI from '../../components/password/PasswordUI';
import type { PasswordProps } from '../../components/password/types';
import { useComponentConfig } from '../config-provider/context';

const Password = (props: PasswordProps) => {
  const config = useComponentConfig('password');

  const mergedProps = {
    ...config,
    ...props
  };

  return <PasswordUI {...mergedProps} />;
};

Password.displayName = 'Password';

export default Password;
