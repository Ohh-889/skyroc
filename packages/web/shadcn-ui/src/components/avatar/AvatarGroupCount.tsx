'use client';

import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { avatarVariants } from './avatar-variants';
import { useAvatarSize } from './AvatarSizeContext';
import type { AvatarGroupCountProps } from './types';

const AvatarGroupCount = forwardRef<HTMLDivElement, AvatarGroupCountProps>((props, ref) => {
  const { className, size: sizeProp, ...rest } = props;

  const contextSize = useAvatarSize();

  const size = sizeProp ?? contextSize;

  const { groupCount } = avatarVariants({ size });

  const mergedCls = cn(groupCount(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="avatar-group-count"
      ref={ref}
    />
  );
});

AvatarGroupCount.displayName = 'AvatarGroupCount';

export default AvatarGroupCount;
