import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/slider';
import type { ComponentRef, RefAttributes } from 'react';
import { sliderVariants } from './slider-variants';
import type { SliderRootProps } from './types';

const SliderRoot = (props: SliderRootProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const { className, ref, size, ...rest } = props;

  const { root } = sliderVariants({ size });

  const mergedCls = cn(root(), className);

  return (
    <Root
      className={mergedCls}
      data-slot="slider-root"
      ref={ref}
      {...rest}
    />
  );
};

SliderRoot.displayName = 'SliderRoot';

export default SliderRoot;
