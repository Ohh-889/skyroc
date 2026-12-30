'use client';

import AlertUI from '../../components/alert/AlertUI';
import type { AlertProps } from '../../components/alert/types';
import { useComponentConfig } from '../config-provider/context';

const Alert = (props: AlertProps) => {
  const config = useComponentConfig('alert');

  const mergedProps = {
    ...config,
    ...props
  };

  return <AlertUI {...mergedProps} />;
};

Alert.displayName = 'Alert';

export default Alert;
