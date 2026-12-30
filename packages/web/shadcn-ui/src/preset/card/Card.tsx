'use client';

import type { RefAttributes } from 'react';
import { CardUI } from '../../components/card/CardUI';
import type { CardProps } from '../../components/card/types';
import { useComponentConfig } from '../config-provider/context';

const Card = (props: CardProps & RefAttributes<HTMLDivElement>) => {
  const config = useComponentConfig('card');

  const mergedProps = {
    ...config,
    ...props
  };

  return <CardUI {...mergedProps} />;
};

Card.displayName = 'Card';

export default Card;
