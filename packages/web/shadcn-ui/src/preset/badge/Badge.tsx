'use client';

import BadgeUI from '../../components/badge/BadgeUI';
import type { BadgeProps } from '../../components/badge/types';
import { useComponentConfig } from '../config-provider/context';

const Badge = (props: BadgeProps) => {
  const config = useComponentConfig('badge');

  const mergedProps = {
    ...config,
    ...props
  };

  return <BadgeUI {...mergedProps} />;
};

Badge.displayName = 'Badge';

export default Badge;
