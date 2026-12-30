import { cn } from '@skyroc/utils';
import { alertVariants } from './alert-variants';
import type { AlertTitleProps } from './types';

const AlertTitle = (props: AlertTitleProps) => {
  const { className, ref, size, ...rest } = props;

  const { title } = alertVariants({ size });

  const mergedCls = cn(title(), className);

  return (
    <div
      className={mergedCls}
      data-slot="alert-title"
      {...rest}
      ref={ref}
    />
  );
};

AlertTitle.displayName = 'AlertTitle';

export default AlertTitle;
