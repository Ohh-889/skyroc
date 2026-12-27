import { cn } from '@skyroc/utils';
import { Check } from 'lucide-react';
import { CommandItem } from '../command';
import { getKeywords } from './shared';
import type { ComboboxItemProps } from './types';

const ComboboxItem = (props: ComboboxItemProps) => {
  const { classNames, onSelect, option, selected, size } = props;

  return (
    <CommandItem
      className={classNames?.item}
      data-checked={selected}
      disabled={option.disabled}
      keywords={getKeywords(option)}
      leading={option.leading}
      size={size}
      value={option.value}
      onSelect={onSelect}
    >
      {option.label}

      <Check
        className={cn('ms-auto shrink-0', selected ? 'opacity-100' : 'opacity-0', classNames?.itemIndicator)}
        data-slot="combobox-item-indicator"
      />
    </CommandItem>
  );
};

export default ComboboxItem;
