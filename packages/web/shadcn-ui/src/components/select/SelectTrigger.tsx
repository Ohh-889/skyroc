import { cn } from '@skyroc/utils';
import { ChevronDown } from 'lucide-react';
import { Icon, Trigger, Value } from 'radix-ui/select';
import { selectVariants } from './select-variants';
import type { SelectTriggerProps } from './types';

const SelectTrigger = (props: SelectTriggerProps) => {
  const { children, className, classNames, leading, placeholder, size, trailing, triggerIcon, ...rest } = props;

  const { selectedValue, trigger, triggerIcon: triggerIconCls } = selectVariants({ size });

  const mergedCls = {
    selectedValueCls: cn(selectedValue(), classNames?.selectedValue),
    triggerCls: cn(trigger(), className || classNames?.trigger),
    triggerIconCls: cn(triggerIconCls(), classNames?.triggerIcon)
  };

  return (
    <Trigger
      {...rest}
      className={mergedCls.triggerCls}
      data-slot="select-trigger"
    >
      {leading}

      {/* Radix ignores className on Value, and needs its own span to align the list, so style a wrapper instead. */}
      {/* Radix 会忽略 Value 的 className，且依赖它自己的 span 来对齐弹层，因此样式加在外层。 */}
      <span
        className={mergedCls.selectedValueCls}
        data-slot="select-trigger-value"
      >
        <Value placeholder={placeholder}>{children}</Value>
      </span>

      {trailing}

      <Icon
        asChild
        className={mergedCls.triggerIconCls}
        data-slot="select-trigger-icon"
      >
        {triggerIcon || <ChevronDown />}
      </Icon>
    </Trigger>
  );
};

export default SelectTrigger;
