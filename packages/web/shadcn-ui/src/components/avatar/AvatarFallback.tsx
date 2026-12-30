'use client';

import { cn } from '@skyroc/utils';
import { Fallback } from 'radix-ui/avatar';
import type { ComponentRef, RefAttributes } from 'react';
import { avatarVariants } from './avatar-variants';
import { useAvatarSize } from './AvatarSizeContext';
import type { AvatarFallbackProps } from './types';

const AvatarFallback = (props: AvatarFallbackProps & RefAttributes<ComponentRef<typeof Fallback>>) => {
  const { className, ref, size: sizeProp, ...rest } = props;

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
};

AvatarFallback.displayName = Fallback.displayName;

export default AvatarFallback;
