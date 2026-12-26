'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { forwardRef, isValidElement } from 'react';
import { alertVariants } from './alert-variants';
import AlertDescription from './AlertDescription';
import AlertRoot from './AlertRoot';
import AlertTitle from './AlertTitle';
import AlertWrapper from './AlertWrapper';
import type { AlertProps } from './types';

const Alert = forwardRef<HTMLDivElement, AlertProps>((props, ref) => {
  const {
    children,
    className,
    classNames,
    color,
    description,
    descriptionProps,
    icon,
    leading,
    size,
    title,
    titleProps,
    trailing,
    variant,
    wrapperProps,
    ...rest
  } = props;

  const { icon: iconCls } = alertVariants({ color, size, variant });

  const mergedCls = cn(iconCls(), classNames?.icon);
  return (
    <AlertRoot
      className={className || classNames?.root}
      color={color}
      size={size}
      variant={variant}
      {...rest}
      ref={ref}
    >
      {leading}
      {icon ? <Slot className={mergedCls}>{isValidElement(icon) ? icon : <span>{icon}</span>}</Slot> : null}

      <AlertWrapper
        className={classNames?.wrapper}
        size={size}
        {...wrapperProps}
      >
        {title ? (
          <AlertTitle
            className={classNames?.title}
            size={size}
            {...titleProps}
          >
            {title}
          </AlertTitle>
        ) : null}

        {description ? (
          <AlertDescription
            className={classNames?.description}
            size={size}
            {...descriptionProps}
          >
            {description}
          </AlertDescription>
        ) : null}

        {children}
      </AlertWrapper>

      {trailing}
    </AlertRoot>
  );
});

Alert.displayName = 'Alert';

export default Alert;
