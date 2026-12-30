import { Content, Portal } from 'radix-ui/context-menu';
import type { ComponentRef, RefAttributes } from 'react';
import MenuContent from '../menu/MenuContent';
import ContextMenuArrow from './ContextMenuArrow';
import type { ContextMenuContentProps } from './types';

const ContextMenuContent = (props: ContextMenuContentProps & RefAttributes<ComponentRef<typeof Content>>) => {
  return (
    <MenuContent
      arrowComponent={ContextMenuArrow}
      component={Content as typeof MenuContent}
      portalComponent={Portal}
      {...props}
    />
  );
};

ContextMenuContent.displayName = 'ContextMenuContent';

export default ContextMenuContent;
