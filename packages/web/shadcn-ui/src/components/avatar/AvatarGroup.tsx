'use client';

import { cn } from '@skyroc/utils';
import { avatarVariants } from './avatar-variants';
import { AvatarSizeProvider } from './AvatarSizeContext';
import type { AvatarGroupProps } from './types';

const AvatarGroup = (props: AvatarGroupProps) => {
  const { className, ref, size, ...rest } = props;

  const { group } = avatarVariants({ size });

  const mergedCls = cn(group(), className);

  return (
    <AvatarSizeProvider value={size}>
      <div
        {...rest}
        className={mergedCls}
        data-slot="avatar-group"
        ref={ref}
      />
    </AvatarSizeProvider>
  );
};

AvatarGroup.displayName = 'AvatarGroup';

export default AvatarGroup;
