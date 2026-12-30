import { cn } from '@skyroc/utils';
import { Group } from 'radix-ui/select';
import SelectItem from './SelectItem';
import SelectLabel from './SelectLabel';
import SelectSeparator from './SelectSeparator';
import { isGroup, isSeparator } from './shared';
import type { SelectOptionProps } from './types';

const SelectOption = (props: SelectOptionProps) => {
  const { classNames, indicatorIcon, item, size } = props;

  if (isSeparator(item)) {
    return (
      <SelectSeparator
        className={classNames?.separator}
        size={size}
        {...item}
      />
    );
  }

  if (isGroup(item)) {
    const { children, className, label, ...rest } = item;
    return (
      <Group
        className={cn(classNames?.group)}
        data-slot="select-group"
      >
        <SelectLabel
          size={size}
          {...rest}
          className={className || classNames?.groupLabel}
        >
          {label}
        </SelectLabel>

        {children.map(({ label: childLabel, ...childRest }) => (
          <SelectItem
            classNames={classNames}
            indicatorIcon={indicatorIcon}
            key={childRest.value}
            size={size}
            {...childRest}
          >
            {childLabel}
          </SelectItem>
        ))}
      </Group>
    );
  }

  const { label, ...rest } = item;

  return (
    <SelectItem
      classNames={classNames}
      indicatorIcon={indicatorIcon}
      size={size}
      {...rest}
    >
      {label}
    </SelectItem>
  );
};

export default SelectOption;
