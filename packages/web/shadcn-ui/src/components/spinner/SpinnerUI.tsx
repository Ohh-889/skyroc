import { cn } from '@skyroc/utils';
import { Loader2 } from 'lucide-react';
import { forwardRef } from 'react';
import { spinnerVariants } from './spinner-variants';
import type { SpinnerProps } from './types';

const SpinnerUI = forwardRef<SVGSVGElement, SpinnerProps>((props, ref) => {
  // ConfigProvider 会给所有组件注入主题 `color`（如 'default'），lucide 会把它写成 SVG 的 stroke 导致图标不可见，
  // 所以这里丢弃 color，颜色统一走 currentColor（text-*）
  const { className, color: _color, size, ...rest } = props as SpinnerProps & { color?: unknown };

  const mergedCls = cn(spinnerVariants({ size }), className);

  return (
    <Loader2
      aria-label="Loading"
      role="status"
      {...rest}
      className={mergedCls}
      data-slot="spinner"
      ref={ref}
    />
  );
});

SpinnerUI.displayName = 'SpinnerUI';

export default SpinnerUI;
