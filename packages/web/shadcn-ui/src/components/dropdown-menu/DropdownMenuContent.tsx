import { cn } from '@skyroc/utils';
import { Content, Portal } from 'radix-ui/dropdown-menu';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import MenuContent from '../menu/MenuContent';
import DropdownMenuArrow from './DropdownMenuArrow';
import type { DropdownMenuContentProps } from './types';

const DropdownMenuContent = forwardRef<ComponentRef<typeof Content>, DropdownMenuContentProps>((props, ref) => {
  const { className, sideOffset = 6, ...rest } = props;

  // Reset the shared menu offsets so the panel aligns with the trigger; sideOffset provides the gap on every side.
  // 重置共用菜单样式中的偏移，使面板与触发元素对齐；各方向的间距统一由 sideOffset 提供。
  const mergedCls = cn('mt-0 translate-x-0 rtl:translate-x-0', className);

  return (
    <MenuContent
      arrowComponent={DropdownMenuArrow}
      className={mergedCls}
      component={Content as typeof MenuContent}
      portalComponent={Portal}
      ref={ref}
      sideOffset={sideOffset}
      {...rest}
    />
  );
});

DropdownMenuContent.displayName = 'DropdownMenuContent';

export default DropdownMenuContent;
