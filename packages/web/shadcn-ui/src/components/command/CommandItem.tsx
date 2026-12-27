import { cn } from '@skyroc/utils';
import { withClassName } from '@skyroc/utils/web';
import { CommandItem as _CommandItem } from 'cmdk';
import { isValidElement } from 'react';
import { commandVariants } from './command-variants';
import CommandShortcut from './CommandShortcut';
import type { CommandItemProps } from './types';

const CommandItem = (props: CommandItemProps) => {
  const { children, className, classNames, leading, shortcut, size, trailing, ...rest } = props;

  const { item, itemIcon } = commandVariants({ size });

  const mergedClass = cn(item(), className || classNames?.item);

  return (
    <_CommandItem
      className={mergedClass}
      data-slot="command-item"
      {...rest}
    >
      {isValidElement(leading) ? withClassName(leading, cn(itemIcon(), classNames?.itemIcon)) : leading}
      {children}
      {trailing}

      {shortcut ? (
        <CommandShortcut
          className={classNames?.shortcut}
          size={size}
          value={shortcut}
        />
      ) : null}
    </_CommandItem>
  );
};

export default CommandItem;
