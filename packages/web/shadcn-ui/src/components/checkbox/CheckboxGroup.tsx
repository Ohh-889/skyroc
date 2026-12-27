'use client';

import { cn } from '@skyroc/utils';
import { useControllableState } from 'radix-ui/internal';
import type { Value } from '../../types/shared';
import { checkboxVariants } from './checkbox-variants';
import { CheckboxGroupProvider } from './CheckboxGroupContext';
import Checkbox from './CheckboxUI';
import type { CheckboxGroupProps } from './types';

const CheckboxGroup = (props: CheckboxGroupProps) => {
  const {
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
    size,
    value: controlledValue
  } = props;

  const [value, setValue] = useControllableState<Value[]>({
    caller: 'checkbox-group',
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
        data-slot="checkbox-group"
        role="group"
      >
        {items.map(item => {
          const { disabled: itemDisabled, label, onCheckedChange, ...itemProps } = item;

          return (
            <Checkbox
              checkedIcon={checkedIcon}
              classNames={classNames}
              color={color}
              indeterminateIcon={indeterminateIcon}
              key={item.value}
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
            >
              {label}
            </Checkbox>
          );
        })}
      </div>
    </CheckboxGroupProvider>
  );
};

CheckboxGroup.displayName = 'CheckboxGroup';

export default CheckboxGroup;
