import { cn } from '@skyroc/utils';
import { checkboxVariants } from './checkbox-variants';
import type { CheckboxRootProps } from './types';

const CheckboxRoot = (props: CheckboxRootProps) => {
  const { className, ref, size, ...rest } = props;

  const { root } = checkboxVariants({ size });

  const mergedCls = cn(root(), className);

  return (
    <div
      className={mergedCls}
      data-slot="checkbox-root"
      {...rest}
      ref={ref}
    />
  );
};

CheckboxRoot.displayName = 'CheckboxRoot';

export default CheckboxRoot;
