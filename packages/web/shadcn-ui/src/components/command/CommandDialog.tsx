import { cn } from '@skyroc/utils';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle
} from '../dialog';
import { commandVariants } from './command-variants';
import type { CommandDialogProps } from './types';

const CommandDialog = (props: CommandDialogProps) => {
  const { children, className, classNames, defaultOpen, description, onOpenChange, open, title, ...rest } = props;

  const { dialog } = commandVariants();

  return (
    <DialogRoot
      data-slot="command-dialog-root"
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogPortal data-slot="command-dialog-portal">
        <DialogOverlay
          className={classNames?.overlay}
          data-slot="command-dialog-overlay"
        />

        <DialogContent
          className={cn(dialog(), className || classNames?.content)}
          data-slot="command-dialog-content"
          {...rest}
        >
          {/* Named for screen readers only; pass `not-sr-only` in classNames.header to show it. */}
          {/* 仅供屏幕阅读器读取；如需显示，可在 classNames.header 中传入 `not-sr-only`。 */}
          <DialogHeader className={cn('sr-only', classNames?.header)}>
            <DialogTitle className={classNames?.title}>{title}</DialogTitle>
            <DialogDescription className={classNames?.description}>{description}</DialogDescription>
          </DialogHeader>

          {children}

          {/* Rendered last so that the search box, not this button, is focused on open. */}
          {/* 放在最后渲染，使打开弹窗时聚焦搜索框而不是关闭按钮。 */}
          <DialogClose
            className={cn('end-1 top-0.75', classNames?.close)}
            data-slot="command-dialog-close"
          />
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  );
};

export default CommandDialog;
