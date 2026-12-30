import { cn } from '@skyroc/utils';
import { Title as _Title } from 'radix-ui/dialog';
import type { ComponentRef, RefAttributes } from 'react';
import { dialogVariants } from './dialog-variants';
import type { DialogTitleProps } from './types';

const DialogTitle = (props: DialogTitleProps & RefAttributes<ComponentRef<typeof _Title>>) => {
  const { className, component: Title = _Title, ref, size, ...rest } = props;

  const { title } = dialogVariants({ size });

  const mergedClass = cn(title(), className);
  return (
    <Title
      {...rest}
      className={mergedClass}
      data-slot="dialog-title"
      ref={ref}
    />
  );
};

DialogTitle.displayName = 'DialogTitle';

export default DialogTitle;
