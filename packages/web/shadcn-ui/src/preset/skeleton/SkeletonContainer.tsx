'use client';

import SkeletonContainerUI from '../../components/skeleton/SkeletonContainer';
import type { SkeletonContainerProps } from '../../components/skeleton/types';
import { useComponentConfig } from '../config-provider/context';

const SkeletonContainer = (props: SkeletonContainerProps) => {
  const config = useComponentConfig('skeleton');

  const mergedProps = {
    ...props,
    // Picked by name: the container has no `size` and would pass it on to the DOM.
    // 逐项读取：容器没有 `size`，整体展开会把它透传到 DOM
    animation: props.animation ?? config?.animation,
    skeletonColor: props.skeletonColor ?? config?.skeletonColor,
    skeletonRadius: props.skeletonRadius ?? config?.skeletonRadius
  };

  return <SkeletonContainerUI {...mergedProps} />;
};

SkeletonContainer.displayName = 'SkeletonContainer';

export default SkeletonContainer;
