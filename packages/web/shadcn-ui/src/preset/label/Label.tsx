'use client';

import type { Root } from 'radix-ui/label';
import type { ComponentRef, RefAttributes } from 'react';
import LabelUI from '../../components/label/LabelUI';
import type { LabelProps } from '../../components/label/types';
import { useComponentConfig } from '../config-provider/context';

const Label = (props: LabelProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const config = useComponentConfig('label');

  const mergedProps = {
    ...config,
    ...props
  };

  return <LabelUI {...mergedProps} />;
};

Label.displayName = 'Label';

export default Label;
