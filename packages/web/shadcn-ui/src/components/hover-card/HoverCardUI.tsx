'use client';

import { Root, Trigger } from 'radix-ui/hover-card';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import HoverCardArrow from './HoverCardArrow';
import HoverCardContent from './HoverCardContent';
import type { HoverCardProps } from './types';

const HoverCardUI = forwardRef<ComponentRef<typeof HoverCardContent>, HoverCardProps>((props, ref) => {
  const { arrowProps, children, className, classNames, contentProps, showArrow, side, size, trigger, ...rest } = props;

  return (
    <Root
      data-slot="hover-card-root"
      {...rest}
    >
      <Trigger
        asChild
        data-slot="hover-card-trigger"
      >
        {trigger}
      </Trigger>

      <HoverCardContent
        className={className || classNames?.content}
        ref={ref}
        side={side}
        size={size}
        {...contentProps}
      >
        {children}

        {showArrow ? (
          <HoverCardArrow
            className={classNames?.arrow}
            size={size}
            {...arrowProps}
          />
        ) : null}
      </HoverCardContent>
    </Root>
  );
});

HoverCardUI.displayName = 'HoverCardUI';

export default HoverCardUI;
