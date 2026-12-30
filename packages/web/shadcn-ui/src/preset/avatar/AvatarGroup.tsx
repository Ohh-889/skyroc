'use client';

import AvatarGroupUI from '../../components/avatar/AvatarGroup';
import type { AvatarGroupProps } from '../../components/avatar/types';
import { useComponentConfig } from '../config-provider/context';

const AvatarGroup = (props: AvatarGroupProps) => {
  const config = useComponentConfig('avatar');

  const mergedProps = {
    ...props,
    // Only the size is shared: `avatar.className` targets each avatar, not the group.
    // 只共享 size：`avatar.className` 面向单个头像，不作用于头像组
    size: props.size ?? config?.size
  };

  return <AvatarGroupUI {...mergedProps} />;
};

AvatarGroup.displayName = 'AvatarGroup';

export default AvatarGroup;
