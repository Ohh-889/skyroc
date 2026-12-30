'use client';

import type { ComponentRef, RefAttributes } from 'react';
import InputOTPUI from '../../components/input-otp/InputOTPUI';
import type { InputOTPProps } from '../../components/input-otp/types';
import { useComponentConfig } from '../config-provider/context';

const InputOTP = (props: InputOTPProps & RefAttributes<ComponentRef<typeof InputOTPUI>>) => {
  const config = useComponentConfig('inputOtp');

  const mergedProps = {
    ...config,
    ...props
  };

  return <InputOTPUI {...mergedProps} />;
};

InputOTP.displayName = 'InputOTP';

export default InputOTP;
