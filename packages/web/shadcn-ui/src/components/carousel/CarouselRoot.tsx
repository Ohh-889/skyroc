'use client';

import { cn } from '@skyroc/utils';
import useEmblaCarousel from 'embla-carousel-react';
import { useDirection } from 'radix-ui/direction';
import { forwardRef, useCallback, useEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { carouselVariants } from './carousel-variants';
import { CarouselContext } from './context';
import type { CarouselApi, CarouselRootProps } from './types';

const VERTICAL_KEYS = { next: 'ArrowDown', prev: 'ArrowUp' };

/** RTL 下横向的「上一张」在右边，左右方向键随之对调 */
const HORIZONTAL_KEYS = {
  ltr: { next: 'ArrowRight', prev: 'ArrowLeft' },
  rtl: { next: 'ArrowLeft', prev: 'ArrowRight' }
};

const Carousel = forwardRef<HTMLDivElement, CarouselRootProps>((props, ref) => {
  const { children, className, dir, opts, orientation = 'horizontal', plugins, setApi, size, ...rest } = props;

  // 组件自身的 dir 优先，其次取 ConfigProvider 下发的 DirectionProvider
  const direction = useDirection(dir === 'rtl' || dir === 'ltr' ? dir : undefined);

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const { root } = carouselVariants({ orientation, size });

  const rootClassName = cn(root(), className);

  const [carouselRef, api] = useEmblaCarousel(
    {
      direction,
      ...opts,
      axis: orientation === 'horizontal' ? 'x' : 'y'
    },
    plugins
  );

  const onSelect = useCallback((carouselApi: CarouselApi) => {
    if (!carouselApi) {
      return;
    }

    setCanScrollPrev(carouselApi.canScrollPrev());
    setCanScrollNext(carouselApi.canScrollNext());
  }, []);

  const scrollPrev = useCallback(() => {
    api?.scrollPrev();
  }, [api]);

  const scrollNext = useCallback(() => {
    api?.scrollNext();
  }, [api]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const keys = orientation === 'vertical' ? VERTICAL_KEYS : HORIZONTAL_KEYS[direction];
      const prevKey = keys.prev;
      const nextKey = keys.next;

      if (event.key === prevKey) {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === nextKey) {
        event.preventDefault();
        scrollNext();
      }
    },
    [direction, orientation, scrollNext, scrollPrev]
  );

  useEffect(() => {
    if (!api || !setApi) {
      return;
    }

    setApi(api);
  }, [api, setApi]);

  function checkApi() {
    if (!api) {
      return;
    }

    onSelect(api);
  }

  useEffect(() => {
    api?.on('reInit', onSelect);
    api?.on('select', onSelect);

    return () => {
      api?.off('reInit', onSelect);
      api?.off('select', onSelect);
    };
  }, [api, onSelect]);

  useEffect(() => {
    checkApi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  return (
    <CarouselContext.Provider
      value={{
        api,
        canScrollNext,
        canScrollPrev,
        carouselRef,
        opts,
        orientation: orientation || (opts?.axis === 'y' ? 'vertical' : 'horizontal'),
        scrollNext,
        scrollPrev
      }}
    >
      <div
        aria-roledescription="carousel"
        className={rootClassName}
        dir={dir}
        ref={ref}
        role="region"
        tabIndex={0}
        onKeyDownCapture={handleKeyDown}
        {...rest}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
});

Carousel.displayName = 'Carousel';

export default Carousel;
