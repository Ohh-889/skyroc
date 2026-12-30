'use client';

import CarouselUI from '../../components/carousel/CarouselUI';
import type { CarouselProps } from '../../components/carousel/types';
import { useComponentConfig } from '../config-provider/context';

const Carousel = (props: CarouselProps) => {
  const config = useComponentConfig('carousel');

  const mergedProps = {
    ...config,
    ...props
  };

  return <CarouselUI {...mergedProps} />;
};

Carousel.displayName = 'Carousel';

export default Carousel;
