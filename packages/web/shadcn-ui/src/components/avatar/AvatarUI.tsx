'use client';

import type { Root } from 'radix-ui/avatar';
import type { ComponentRef, RefAttributes } from 'react';
import AvatarBadge from './AvatarBadge';
import AvatarFallback from './AvatarFallback';
import AvatarImage from './AvatarImage';
import AvatarRoot from './AvatarRoot';
import type { AvatarProps } from './types';

const Avatar = (props: AvatarProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const {
    alt,
    badge,
    badgeProps,
    className,
    classNames,
    delayMs,
    fallback,
    fallbackProps,
    ref,
    rootProps,
    size,
    ...rest
  } = props;

  return (
    <AvatarRoot
      className={className || classNames?.root}
      ref={ref}
      size={size}
      {...rootProps}
    >
      <AvatarImage
        alt={alt}
        className={classNames?.image}
        {...rest}
      />

      {/* 图片未加载时 img 不在页面中，由回退内容承担 alt 的语义 */}
      <AvatarFallback
        aria-label={alt || undefined}
        className={classNames?.fallback}
        delayMs={delayMs}
        role={alt ? 'img' : undefined}
        {...fallbackProps}
      >
        {fallback}
      </AvatarFallback>

      {badge ? (
        <AvatarBadge
          className={classNames?.badge}
          {...badgeProps}
        >
          {badge === true ? null : badge}
        </AvatarBadge>
      ) : null}
    </AvatarRoot>
  );
};

Avatar.displayName = 'AvatarUI';

export default Avatar;
