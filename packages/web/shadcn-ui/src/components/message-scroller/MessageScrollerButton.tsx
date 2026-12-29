'use client';

import { MessageScroller } from '@shadcn/react/message-scroller';
import { cn } from '@skyroc/utils';
import { ArrowDown } from 'lucide-react';
import { forwardRef } from 'react';
import { ButtonIcon } from '../button';
import { messageScrollerVariants } from './message-scroller-variants';
import type { MessageScrollerButtonProps } from './types';

const MessageScrollerButton = forwardRef<HTMLButtonElement, MessageScrollerButtonProps>((props, ref) => {
  const {
    'aria-label': ariaLabel,
    behavior,
    children,
    className,
    color,
    direction = 'end',
    fitContent,
    icon,
    iconProps,
    leading,
    loading,
    shadow,
    shape = 'circle',
    size,
    trailing,
    variant = 'pure',
    ...rest
  } = props;

  const { button } = messageScrollerVariants();

  const mergedCls = cn(button(), className);

  // A text child already names the button, so the default label only applies to icons.
  // 文字内容本身就是按钮名称，默认 aria-label 只用于图标
  const defaultLabel = typeof children === 'string' && children ? undefined : `Scroll to ${direction}`;

  return (
    <MessageScroller.Button
      {...rest}
      aria-label={ariaLabel ?? defaultLabel}
      behavior={behavior}
      data-slot="message-scroller-button"
      direction={direction}
      ref={ref}
      render={
        <ButtonIcon
          className={mergedCls}
          color={color}
          fitContent={fitContent}
          icon={icon}
          iconProps={iconProps}
          leading={leading}
          loading={loading}
          shadow={shadow}
          shape={shape}
          size={size}
          trailing={trailing}
          variant={variant}
        >
          {children || (icon ? null : <ArrowDown />)}
        </ButtonIcon>
      }
    />
  );
});

MessageScrollerButton.displayName = 'MessageScrollerButton';

export default MessageScrollerButton;
