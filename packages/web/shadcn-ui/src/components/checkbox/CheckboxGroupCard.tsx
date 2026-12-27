'use client';

import { cn } from '@skyroc/utils';
import { useControllableState } from 'radix-ui/internal';
import type { Value } from '../../types/shared';
import { checkboxVariants } from './checkbox-variants';
import CheckboxCard from './CheckboxCard';
import { CheckboxGroupProvider } from './CheckboxGroupContext';
import type { CheckboxGroupCardProps } from './types';

const CheckboxGroupCard = (props: CheckboxGroupCardProps) => {
  const {
    checkboxPosition = 'right',
    checkedIcon,
    className,
    classNames,
    color,
    defaultValue,
    disabled,
    indeterminateIcon,
    items,
    onValueChange,
    orientation = 'horizontal',
    shape = 'rounded',
    size,
    value: controlledValue
  } = props;

  const [value, setValue] = useControllableState<Value[]>({
    caller: 'checkbox-group-card',
    defaultProp: defaultValue ?? [],
    onChange: onValueChange,
    prop: controlledValue
  });

  const { groupRoot } = checkboxVariants({ orientation, size });

  const mergedCls = cn(groupRoot(), className || classNames?.groupRoot);

  const handleValueChange = (itemValue: Value, checked: boolean) => {
    setValue(checked ? [...value, itemValue] : value.filter(v => v !== itemValue));
  };

  const contextValue = {
    color,
    disabled,
    onValueChange: handleValueChange,
    size,
    value
  };

  return (
    <CheckboxGroupProvider value={contextValue}>
      <div
        className={mergedCls}
        data-slot="checkbox-group-card"
        role="group"
      >
        {items.map(item => {
          const { disabled: itemDisabled, onCheckedChange, ...itemProps } = item;

          return (
            <CheckboxCard
              checkboxPosition={checkboxPosition}
              checkedIcon={checkedIcon}
              classNames={classNames}
              color={color}
              indeterminateIcon={indeterminateIcon}
              key={item.value}
              shape={shape}
              size={size}
              {...itemProps}
              checked={value.includes(item.value)}
              disabled={disabled || itemDisabled}
              onCheckedChange={checked => {
                onCheckedChange?.(checked);

                if (checked !== 'indeterminate') {
                  handleValueChange(item.value, checked);
                }
              }}
            />
          );
        })}
      </div>
    </CheckboxGroupProvider>
  );
};

CheckboxGroupCard.displayName = 'CheckboxGroupCard';

export default CheckboxGroupCard;
