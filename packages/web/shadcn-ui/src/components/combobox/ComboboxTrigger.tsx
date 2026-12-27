import { cn } from '@skyroc/utils';
import { ChevronsUpDown } from 'lucide-react';
import { Trigger } from 'radix-ui/popover';
import { forwardRef } from 'react';
import { selectVariants } from '../select/select-variants';
import type { ComboboxTriggerProps } from './types';

const ComboboxTrigger = forwardRef<HTMLButtonElement, ComboboxTriggerProps>((props, ref) => {
  const { className, classNames, placeholder, selected, size, ...rest } = props;

  const { trigger, triggerIcon } = selectVariants({ size });

  const mergedCls = {
    triggerCls: cn(trigger(), classNames?.trigger, className),
    triggerIconCls: cn(triggerIcon(), classNames?.triggerIcon)
  };

  return (
    <Trigger
      role="combobox"
      {...rest}
      className={mergedCls.triggerCls}
      data-placeholder={selected ? undefined : ''}
      data-slot="combobox-trigger"
      ref={ref}
    >
      <span
        className={cn(classNames?.value)}
        data-slot="combobox-value"
      >
        {selected ? selected.label : placeholder}
      </span>

      <ChevronsUpDown
        className={mergedCls.triggerIconCls}
        data-slot="combobox-trigger-icon"
      />
    </Trigger>
  );
});

ComboboxTrigger.displayName = 'ComboboxTrigger';

export default ComboboxTrigger;
