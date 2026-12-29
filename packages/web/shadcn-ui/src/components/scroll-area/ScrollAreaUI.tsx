'use client';

import type { Root } from 'radix-ui/scroll-area';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';

import ScrollAreaCorner from './ScrollAreaCorner';
import ScrollAreaRoot from './ScrollAreaRoot';
import ScrollAreaScrollbar from './ScrollAreaScrollbar';
import ScrollAreaThumb from './ScrollAreaThumb';
import ScrollAreaViewport from './ScrollAreaViewport';
import type { ScrollAreaProps } from './types';

const ScrollAreaUI = forwardRef<ComponentRef<typeof Root>, ScrollAreaProps>((props, ref) => {
  const {
    children,
    className,
    classNames,
    nonce,
    orientation,
    scrollbarProps,
    size,
    thumbProps,
    viewportProps,
    ...rest
  } = props;

  return (
    <ScrollAreaRoot
      className={className || classNames?.root}
      {...rest}
      ref={ref}
    >
      <ScrollAreaViewport
        className={classNames?.viewport}
        nonce={nonce}
        {...viewportProps}
      >
        {children}
      </ScrollAreaViewport>

      <ScrollAreaScrollbar
        className={classNames?.scrollbar}
        orientation={orientation}
        size={size}
        {...scrollbarProps}
      >
        <ScrollAreaThumb
          className={classNames?.thumb}
          {...thumbProps}
        />
      </ScrollAreaScrollbar>

      <ScrollAreaCorner className={classNames?.corner} />
    </ScrollAreaRoot>
  );
});

ScrollAreaUI.displayName = 'ScrollAreaUI';

export default ScrollAreaUI;
