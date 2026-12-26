'use client';

import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { avatarVariants } from './avatar-variants';
import { useAvatarSize } from './AvatarSizeContext';
import type { AvatarBadgeProps } from './types';

const AvatarBadge = forwardRef<HTMLSpanElement, AvatarBadgeProps>((props, ref) => {
  const { className, size: sizeProp, ...rest } = props;

  const contextSize = useAvatarSize();

  const size = sizeProp ?? contextSize;

  const { badge } = avatarVariants({ size });

  const mergedCls = cn(badge(), className);

  return (
    <span
      {...rest}
      className={mergedCls}
      data-slot="avatar-badge"
      ref={ref}
    />
  );
});

AvatarBadge.displayName = 'AvatarBadge';

export default AvatarBadge;
