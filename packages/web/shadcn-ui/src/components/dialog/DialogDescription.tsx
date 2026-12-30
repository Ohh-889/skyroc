import { cn } from '@skyroc/utils';
import { Description as _Description } from 'radix-ui/dialog';
import type { ComponentRef, RefAttributes } from 'react';
import { dialogVariants } from './dialog-variants';
import type { DialogDescriptionProps } from './types';

const DialogDescription = (props: DialogDescriptionProps & RefAttributes<ComponentRef<typeof _Description>>) => {
  const { className, component: Description = _Description, ref, size, ...rest } = props;

  const { description } = dialogVariants({ size });

  const mergedClass = cn(description(), className);
  return (
    <Description
      {...rest}
      className={mergedClass}
      data-slot="dialog-description"
      ref={ref}
    />
  );
};

DialogDescription.displayName = 'DialogDescription';

export default DialogDescription;
