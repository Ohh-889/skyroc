'use client';

import type { ComponentRef, RefAttributes } from 'react';
import CollapsibleUI from '../../components/collapsible/CollapsibleUI';
import type { CollapsibleProps } from '../../components/collapsible/types';
import { useComponentConfig } from '../config-provider/context';

const Collapsible = (props: CollapsibleProps & RefAttributes<ComponentRef<typeof CollapsibleUI>>) => {
  const config = useComponentConfig('collapsible');

  const mergedProps = {
    ...config,
    ...props
  };

  return <CollapsibleUI {...mergedProps} />;
};

Collapsible.displayName = 'Collapsible';

export default Collapsible;
