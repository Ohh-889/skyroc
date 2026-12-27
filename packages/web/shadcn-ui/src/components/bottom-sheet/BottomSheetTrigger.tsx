'use client';

import { Drawer } from 'vaul';
import type { BottomSheetTriggerProps } from './types';

// 必须用 vaul 自带的 Trigger：vaul 与 radix-ui 依赖的 react-dialog 版本不同，context 不互通
const BottomSheetTrigger = (props: BottomSheetTriggerProps) => {
  return (
    <Drawer.Trigger
      data-slot="bottom-sheet-trigger"
      {...props}
    />
  );
};

export default BottomSheetTrigger;
