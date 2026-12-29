'use client';

import type { Content } from 'radix-ui/popover';
import { Close, Portal, Root, Trigger } from 'radix-ui/popover';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import PopoverAnchor from './PopoverAnchor';
import PopoverArrow from './PopoverArrow';
import PopoverContent from './PopoverContent';
import PopoverDescription from './PopoverDescription';
import PopoverHeader from './PopoverHeader';
import PopoverTitle from './PopoverTitle';
import type { PopoverProps } from './types';

const PopoverUI = forwardRef<ComponentRef<typeof Content>, PopoverProps>((props, ref) => {
  const {
    anchorProps,
    arrowHeight,
    arrowProps,
    arrowWidth,
    children,
    className,
    classNames,
    closeIcon,
    container,
    contentProps,
    defaultOpen,
    description,
    descriptionProps,
    disabledPortal,
    forceMount,
    forceMountPortal,
    headerProps,
    modal,
    onOpenChange,
    open,
    showArrow,
    size,
    title,
    titleProps,
    trigger,
    ...rest
  } = props;

  const content = (
    <PopoverContent
      {...rest}
      {...contentProps}
      className={className || classNames?.content || contentProps?.className}
      ref={ref}
      size={size}
    >
      {title || description ? (
        <PopoverHeader
          className={classNames?.header}
          size={size}
          {...headerProps}
        >
          {title ? (
            <PopoverTitle
              className={classNames?.title}
              size={size}
              {...titleProps}
            >
              {title}
            </PopoverTitle>
          ) : null}

          {description ? (
            <PopoverDescription
              className={classNames?.description}
              size={size}
              {...descriptionProps}
            >
              {description}
            </PopoverDescription>
          ) : null}
        </PopoverHeader>
      ) : null}

      {children}
      {closeIcon ? <Close asChild>{closeIcon}</Close> : null}

      {showArrow ? (
        <PopoverArrow
          className={classNames?.arrow}
          size={size}
          {...arrowProps}
          style={{ height: arrowHeight, width: arrowWidth, ...arrowProps?.style }}
        />
      ) : null}
    </PopoverContent>
  );

  return (
    <Root
      defaultOpen={defaultOpen}
      modal={modal}
      open={open}
      onOpenChange={onOpenChange}
    >
      {anchorProps ? (
        <PopoverAnchor
          className={classNames?.anchor}
          {...anchorProps}
        />
      ) : null}

      <Trigger asChild>{trigger}</Trigger>

      {disabledPortal ? (
        content
      ) : (
        <Portal
          container={container}
          data-slot="popover-portal"
          forceMount={forceMountPortal || forceMount}
        >
          {content}
        </Portal>
      )}
    </Root>
  );
});

PopoverUI.displayName = 'PopoverUI';

export default PopoverUI;
