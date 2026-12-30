import { cn } from '@skyroc/utils';
import { Check } from 'lucide-react';
import { Item, ItemIndicator, ItemText } from 'radix-ui/select';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { selectVariants } from './select-variants';
import type { SelectItemProps } from './types';

const SelectItem = forwardRef<ComponentRef<typeof Item>, SelectItemProps>((props, ref) => {
  const { children, className, classNames, indicatorIcon, leading, size, trailing, ...rest } = props;

  const { item, itemIndicator, itemText } = selectVariants({ size });

  const mergedCls = {
    itemCls: cn(item(), className || classNames?.item),
    itemIndicatorCls: cn(itemIndicator(), classNames?.itemIndicator),
    itemTextCls: cn(itemText(), classNames?.itemText)
  };

  return (
    <Item
      {...rest}
      className={mergedCls.itemCls}
      data-slot="select-item"
      ref={ref}
    >
      {leading}

      {/* Radix ignores className on ItemText, so style a wrapper instead. */}
      {/* Radix 会忽略 ItemText 的 className，因此样式加在外层。 */}
      <span
        className={mergedCls.itemTextCls}
        data-slot="select-item-text"
      >
        <ItemText>{children}</ItemText>
      </span>

      {trailing}

      <ItemIndicator
        asChild
        className={mergedCls.itemIndicatorCls}
        data-slot="select-item-indicator"
      >
        {indicatorIcon || <Check />}
      </ItemIndicator>
    </Item>
  );
});

SelectItem.displayName = 'SelectItem';

export default SelectItem;
