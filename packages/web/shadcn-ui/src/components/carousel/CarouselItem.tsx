'use client';

import { cn } from '@skyroc/utils';
import { carouselVariants } from './carousel-variants';
import { useCarousel } from './context';
import type { CarouselItemProps } from './types';

const CarouselItem = (props: CarouselItemProps) => {
  const { className, ref, size, ...rest } = props;

  const { orientation } = useCarousel();

  const { item } = carouselVariants({ orientation, size });

  const itemClassName = cn(item(), className);

  return (
    <div
      aria-roledescription="slide"
      className={itemClassName}
      ref={ref}
      role="group"
      {...rest}
    />
  );
};

CarouselItem.displayName = 'CarouselItem';

export default CarouselItem;
