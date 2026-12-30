'use client';

import type { ComponentRef, RefAttributes } from 'react';
import CollapsibleContent from './CollapsibleContent';
import CollapsibleRoot from './CollapsibleRoot';
import type { CollapsibleProps } from './types';

const CollapsibleUI = (props: CollapsibleProps & RefAttributes<ComponentRef<typeof CollapsibleRoot>>) => {
  const { children, className, classNames, content, forceMountContent, ref, ...rest } = props;

  return (
    <CollapsibleRoot
      className={className || classNames?.root}
      ref={ref}
      {...rest}
    >
      {children}

      <CollapsibleContent
        className={classNames?.content}
        forceMount={forceMountContent}
      >
        {content}
      </CollapsibleContent>
    </CollapsibleRoot>
  );
};

CollapsibleUI.displayName = 'CollapsibleUI';

export default CollapsibleUI;
