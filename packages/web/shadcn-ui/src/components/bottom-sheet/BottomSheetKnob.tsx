import { cn } from '@skyroc/utils';
import { Handle } from 'vaul';
import { bottomSheetVariants } from './bottom-sheet-variants';
import type { BottomSheetKnobProps } from './types';

const BottomSheetKnob = (props: BottomSheetKnobProps) => {
  const { className, size, ...rest } = props;

  const { knob } = bottomSheetVariants({ size });

  const mergedCls = cn(knob(), className);

  // data-vaul-handle 置空：vaul 通过它注入的样式不在 @layer 内，会盖掉 Tailwind 类
  // preventCycle：点击不切换吸附点，也不会关闭 dismissible={false} 的面板，只负责拖拽
  return (
    <Handle
      preventCycle
      className={mergedCls}
      data-slot="bottom-sheet-knob"
      data-vaul-handle={undefined}
      {...rest}
    />
  );
};

export default BottomSheetKnob;
