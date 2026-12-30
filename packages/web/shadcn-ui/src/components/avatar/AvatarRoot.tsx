'use client';

import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/avatar';
import type { ComponentRef, RefAttributes } from 'react';
import { avatarVariants } from './avatar-variants';
import { AvatarSizeProvider, useAvatarSize } from './AvatarSizeContext';
import type { AvatarRootProps } from './types';

const AvatarRoot = (props: AvatarRootProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const { className, ref, size: sizeProp, ...rest } = props;

  const contextSize = useAvatarSize();

  const size = sizeProp ?? contextSize;

  const { root } = avatarVariants({ size });

  const mergedCls = cn(root(), className);

  return (
    <AvatarSizeProvider value={size}>
      <Root
        className={mergedCls}
        data-slot="avatar-root"
        ref={ref}
        {...rest}
      />
    </AvatarSizeProvider>
  );
};

AvatarRoot.displayName = Root.displayName;

export default AvatarRoot;
