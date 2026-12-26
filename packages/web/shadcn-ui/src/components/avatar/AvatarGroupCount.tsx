'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { forwardRef } from 'react';
import { avatarVariants } from './avatar-variants';
import { useAvatarSize } from './AvatarSizeContext';
import type { AvatarGroupCountProps } from './types';

const AvatarGroupCount = forwardRef<HTMLDivElement, AvatarGroupCountProps>((props, ref) => {
  const { asChild, className, size: sizeProp, ...rest } = props;

  const Comp = asChild ? Slot : 'div';

  const contextSize = useAvatarSize();

  const size = sizeProp ?? contextSize;

  const { groupCount } = avatarVariants({ size });

  const mergedCls = cn(groupCount(), className);

  return (
    <Comp
      {...rest}
      className={mergedCls}
      data-slot="avatar-group-count"
      ref={ref}
    />
  );
});

AvatarGroupCount.displayName = 'AvatarGroupCount';

export default AvatarGroupCount;
