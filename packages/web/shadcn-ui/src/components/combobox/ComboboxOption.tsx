import { CommandGroup } from '../command';
import ComboboxItem from './ComboboxItem';
import { isGroup } from './shared';
import type { ComboboxOptionProps } from './types';

const ComboboxOption = (props: ComboboxOptionProps) => {
  const { classNames, item, onSelect, size, value } = props;

  if (isGroup(item)) {
    return (
      <CommandGroup
        classNames={classNames}
        heading={item.label}
        size={size}
      >
        {item.children.map(option => (
          <ComboboxItem
            classNames={classNames}
            key={option.value}
            option={option}
            selected={option.value === value}
            size={size}
            onSelect={onSelect}
          />
        ))}
      </CommandGroup>
    );
  }

  return (
    <ComboboxItem
      classNames={classNames}
      option={item}
      selected={item.value === value}
      size={size}
      onSelect={onSelect}
    />
  );
};

export default ComboboxOption;
