import { cn } from '@skyroc/utils';
import { skeletonVariants } from './skeleton-variants';
import type { SkeletonProps } from './types';

const SkeletonUI = (props: SkeletonProps) => {
  const { children, className, loading = true, ...rest } = props;

  const mergedCls = cn(skeletonVariants(), className);

  // Loading finished: render the real content without the placeholder block
  // 加载完成：直接渲染真实内容，不再保留占位块
  if (!loading) {
    return children;
  }

  return (
    <div
      className={mergedCls}
      data-slot="skeleton"
      {...rest}
    />
  );
};

export default SkeletonUI;
