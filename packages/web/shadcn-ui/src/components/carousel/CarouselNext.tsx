'use client';

import { cn } from '@skyroc/utils';
import { ChevronRight } from 'lucide-react';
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

  const { canScrollNext, orientation, scrollNext } = useCarousel();

  const { next } = carouselVariants({ orientation, size });

  const nextClassName = cn(next(), className);

  // 文字内容本身就是按钮名称，默认 aria-label 只用于图标等非文字内容，避免覆盖可见文字
  const defaultLabel = typeof children === 'string' && children ? undefined : 'Next slide';

  return (
    <ButtonIcon
      className={nextClassName}
      disabled={!canScrollNext || disabled}
      ref={ref}
      shape={shape}
      size={size}
      variant={variant}
      onClick={scrollNext}
      aria-label={ariaLabel ?? defaultLabel}
      {...rest}
    >
      {children || <ChevronRight className={orientation === 'horizontal' ? 'rtl:rotate-180' : undefined} />}
    </ButtonIcon>
  );
});

CarouselNext.displayName = 'CarouselNext';

export default CarouselNext;
