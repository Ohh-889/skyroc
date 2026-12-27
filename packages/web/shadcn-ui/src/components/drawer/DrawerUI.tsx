'use client';

import { Dialog } from '../dialog';
import DrawerContent from './DrawerContent';
import { drawerVariants } from './drawer-variants';
import type { DrawerProps } from './types';

const DrawerUI = (props: DrawerProps) => {
  const { children, scrollable = true, size, ...rest } = props;

  const { body } = drawerVariants({ scrollable, size });

  return (
    <Dialog
      contentComponent={DrawerContent}
      size={size}
      {...rest}
    >
      <div className={body()}>{children}</div>
    </Dialog>
  );
};

export default DrawerUI;
