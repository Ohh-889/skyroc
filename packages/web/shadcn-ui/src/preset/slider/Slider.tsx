'use client';

import type { ComponentRef, RefAttributes } from 'react';
import type SliderRoot from '../../components/slider/SliderRoot';
import SliderUI from '../../components/slider/SliderUI';
import type { SliderProps } from '../../components/slider/types';
import { useComponentConfig } from '../config-provider/context';

const Slider = (props: SliderProps & RefAttributes<ComponentRef<typeof SliderRoot>>) => {
  const config = useComponentConfig('slider');

  const mergedProps = {
    ...config,
    ...props
  };

  return <SliderUI {...mergedProps} />;
};

Slider.displayName = 'Slider';

export default Slider;
