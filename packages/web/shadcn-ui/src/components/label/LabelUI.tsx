'use client';

import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/label';
import type { ComponentRef, RefAttributes } from 'react';
import { labelVariants } from './label-variants';
import type { LabelProps } from './types';

const LabelUI = (props: LabelProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const { className, ref, size, ...rest } = props;

  const mergedCls = cn(labelVariants({ size }), className);

  return (
    <Root
      className={mergedCls}
      ref={ref}
      {...rest}
    />
  );
};

LabelUI.displayName = 'LabelUI';

export default LabelUI;
