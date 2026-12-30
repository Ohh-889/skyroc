import { cn } from '@skyroc/utils';
import { Content as _Content } from 'radix-ui/dialog';
import type { ComponentRef, RefAttributes } from 'react';
import { dialogVariants } from './dialog-variants';
import type { DialogContentProps } from './types';

const DialogContent = (props: DialogContentProps & RefAttributes<ComponentRef<typeof _Content>>) => {
  const { className, component: Content = _Content, ref, size, ...rest } = props;

  const { content } = dialogVariants({ size });

  const mergedClass = cn(content(), className);
  return (
    <Content
      className={mergedClass}
      data-slot="dialog-content"
      ref={ref}
      {...rest}
    />
  );
};

DialogContent.displayName = 'DialogContent';

export default DialogContent;
