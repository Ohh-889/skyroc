import { cn } from '@skyroc/utils';
import { Content } from 'radix-ui/collapsible';
import type { ComponentRef, RefAttributes } from 'react';
import { collapsibleVariants } from './collapsible-variants';
import type { CollapsibleContentProps } from './types';

const CollapsibleContent = (props: CollapsibleContentProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const { className, ref, ...rest } = props;

  const { content } = collapsibleVariants();

  const mergedCls = cn(content(), className);

  return (
    <Content
      className={mergedCls}
      data-slot="collapsible-content"
      ref={ref}
      {...rest}
    />
  );
};

CollapsibleContent.displayName = 'CollapsibleContent';

export default CollapsibleContent;
