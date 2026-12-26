'use client';

import { cn } from '@skyroc/utils';
import { Fallback } from 'radix-ui/avatar';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { avatarVariants } from './avatar-variants';
import { useAvatarSize } from './AvatarSizeContext';
import type { AvatarFallbackProps } from './types';

const AvatarFallback = forwardRef<ComponentRef<typeof Fallback>, AvatarFallbackProps>((props, ref) => {
  const { className, size: sizeProp, ...rest } = props;

  const contextSize = useAvatarSize();

  const size = sizeProp ?? contextSize;

  const { fallback } = avatarVariants({ size });

  const mergedCls = cn(fallback(), className);

  return (
    <Fallback
      className={mergedCls}
      data-slot="avatar-fallback"
      ref={ref}
      {...rest}
    />
  );
});

AvatarFallback.displayName = Fallback.displayName;

export default AvatarFallback;
