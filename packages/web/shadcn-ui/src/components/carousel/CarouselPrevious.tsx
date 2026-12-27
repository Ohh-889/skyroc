'use client';

import { cn } from '@skyroc/utils';
import { ChevronLeft } from 'lucide-react';
import { forwardRef } from 'react';
import { ButtonIcon } from '../button';
import { carouselVariants } from './carousel-variants';
import { useCarousel } from './context';
import type { CarouselNextProps } from './types';

const CarouselNext = forwardRef<HTMLButtonElement, CarouselNextProps>((props, ref) => {
  const {
    'aria-label': ariaLabel,
    children,
    className,
    disabled,
    shape = 'circle',
    size,
    variant = 'pure',
    ...rest
  } = props;

  const { canScrollPrev, orientation, scrollPrev } = useCarousel();

  const { previous } = carouselVariants({ orientation, size });

  const previousClassName = cn(previous(), className);

  // 文字内容本身就是按钮名称，默认 aria-label 只用于图标等非文字内容，避免覆盖可见文字
  const defaultLabel = typeof children === 'string' && children ? undefined : 'Previous slide';

  return (
    <ButtonIcon
      className={previousClassName}
      disabled={!canScrollPrev || disabled}
      ref={ref}
      shape={shape}
      size={size}
      variant={variant}
      onClick={scrollPrev}
      aria-label={ariaLabel ?? defaultLabel}
      {...rest}
    >
      {children || <ChevronLeft className={orientation === 'horizontal' ? 'rtl:rotate-180' : undefined} />}
    </ButtonIcon>
  );
});

CarouselNext.displayName = 'CarouselNext';

export default CarouselNext;
