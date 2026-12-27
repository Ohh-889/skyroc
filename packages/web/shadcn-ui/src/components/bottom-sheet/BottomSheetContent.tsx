import { cn } from '@skyroc/utils';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { Content, Portal } from 'vaul';
import { bottomSheetVariants } from './bottom-sheet-variants';
import BottomSheetContentBody from './BottomSheetContentBody';
import BottomSheetKnob from './BottomSheetKnob';
import BottomSheetOverlay from './BottomSheetOverlay';
import type { BottomSheetContentProps } from './types';

const BottomSheetContent = forwardRef<ComponentRef<typeof Content>, BottomSheetContentProps>((props, ref) => {
  const { children, className, classNames, size, ...rest } = props;

  const { content } = bottomSheetVariants({ size });

  const mergedCls = cn(content(), className, classNames?.content);

  return (
    <Portal>
      <BottomSheetOverlay className={classNames?.overlay} />

      <Content
        className={mergedCls}
        data-slot="bottom-sheet-content"
        ref={ref}
        {...rest}
      >
        <BottomSheetKnob
          className={classNames?.knob}
          size={size}
        />

        <BottomSheetContentBody
          className={classNames?.contentBody}
          size={size}
        >
          {children}
        </BottomSheetContentBody>
      </Content>
    </Portal>
  );
});

BottomSheetContent.displayName = 'BottomSheetContent';

export default BottomSheetContent;
