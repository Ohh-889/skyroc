import { cn } from '@skyroc/utils';
import { alertVariants } from './alert-variants';
import type { AlertDescriptionProps } from './types';

const AlertDescription = (props: AlertDescriptionProps) => {
  const { className, ref, size, ...rest } = props;

  const { description } = alertVariants({ size });

  const mergedCls = cn(description(), className);

  return (
    <div
      className={mergedCls}
      data-slot="alert-description"
      {...rest}
      ref={ref}
    />
  );
};

AlertDescription.displayName = 'AlertDescription';

export default AlertDescription;
