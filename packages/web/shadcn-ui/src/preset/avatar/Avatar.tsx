'use client';

import type { Root } from 'radix-ui/avatar';
import type { ComponentRef, RefAttributes } from 'react';
import { useAvatarSize } from '../../components/avatar/AvatarSizeContext';
import AvatarUI from '../../components/avatar/AvatarUI';
import type { AvatarProps } from '../../components/avatar/types';
import { useComponentConfig } from '../config-provider/context';

const Avatar = (props: AvatarProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const config = useComponentConfig('avatar');
  const groupSize = useAvatarSize();

  const mergedProps = {
    ...config,
    ...props,
    // 头像组的 size 优先于全局配置
    size: props.size ?? groupSize ?? config?.size
  };

  return <AvatarUI {...mergedProps} />;
};

Avatar.displayName = 'Avatar';

export default Avatar;
