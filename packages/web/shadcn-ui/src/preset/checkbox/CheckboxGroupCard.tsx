'use client';

import CheckboxGroupCardUI from '../../components/checkbox/CheckboxGroupCard';
import type { CheckboxGroupCardProps } from '../../components/checkbox/types';
import { useComponentConfig } from '../config-provider/context';

const CheckboxGroupCard = (props: CheckboxGroupCardProps) => {
  const config = useComponentConfig('checkbox');

  const mergedProps = {
    ...config,
    ...props,
    // `checkbox.className` targets a single checkbox; style this one through `classNames.groupRoot`.
    // `checkbox.className` 面向单个复选框，这里请用 `classNames.groupRoot` 配置
    className: props.className
  };

  return <CheckboxGroupCardUI {...mergedProps} />;
};

CheckboxGroupCard.displayName = 'CheckboxGroupCard';

export default CheckboxGroupCard;
