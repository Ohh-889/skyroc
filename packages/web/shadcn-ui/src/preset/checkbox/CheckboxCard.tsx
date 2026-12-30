'use client';

import type { Ref } from 'react';
import CheckboxCardUI from '../../components/checkbox/CheckboxCard';
import type { CheckboxCardProps } from '../../components/checkbox/types';
import { useComponentConfig } from '../config-provider/context';

const CheckboxCard = (props: CheckboxCardProps & { ref?: Ref<HTMLLabelElement> }) => {
  const config = useComponentConfig('checkbox');

  const mergedProps = {
    ...config,
    ...props,
    // `checkbox.className` targets a single checkbox; style this one through `classNames.card`.
    // `checkbox.className` 面向单个复选框，这里请用 `classNames.card` 配置
    className: props.className
  };

  return <CheckboxCardUI {...mergedProps} />;
};

CheckboxCard.displayName = 'CheckboxCard';

export default CheckboxCard;
