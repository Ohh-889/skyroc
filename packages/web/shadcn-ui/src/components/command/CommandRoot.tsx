import { cn } from '@skyroc/utils';
import { CommandRoot as _CommandRoot } from 'cmdk';
import type { ComponentRef, RefAttributes } from 'react';
import { commandVariants } from './command-variants';
import type { CommandRootProps } from './types';

const CommandRoot = (props: CommandRootProps & RefAttributes<ComponentRef<typeof _CommandRoot>>) => {
  const { className, ref, size, ...rest } = props;

  const { root } = commandVariants({ size });

  const mergedClass = cn(root(), className);
  return (
    <_CommandRoot
      className={mergedClass}
      data-slot="command-root"
      ref={ref}
      {...rest}
    />
  );
};

CommandRoot.displayName = 'CommandRoot';

export default CommandRoot;
