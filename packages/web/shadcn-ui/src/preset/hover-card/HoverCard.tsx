'use client';

import type { ComponentRef, RefAttributes } from 'react';
import HoverCardUI from '../../components/hover-card/HoverCardUI';
import type { HoverCardProps } from '../../components/hover-card/types';
import { useComponentConfig } from '../config-provider/context';

const HoverCard = (props: HoverCardProps & RefAttributes<ComponentRef<typeof HoverCardUI>>) => {
  const config = useComponentConfig('hoverCard');

  const mergedProps = {
    ...config,
    ...props
  };

  return <HoverCardUI {...mergedProps} />;
};

HoverCard.displayName = 'HoverCard';

export default HoverCard;
