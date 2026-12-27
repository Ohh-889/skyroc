import { cn } from '@skyroc/utils';
import { Content } from 'radix-ui/dialog';
import { drawerVariants } from './drawer-variants';
import type { DrawerContentProps } from './types';

const DrawerContent = (props: DrawerContentProps) => {
  const { className, side = 'right', size, ...rest } = props;

  const { content } = drawerVariants({ side, size });

  const mergedCls = cn(content(), className);

  return (
    <Content
      className={mergedCls}
      data-side={side}
      data-slot="drawer-content"
      {...rest}
    />
  );
};

export default DrawerContent;
