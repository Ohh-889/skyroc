'use client';

import CheckboxGroupUI from '../../components/checkbox/CheckboxGroup';
import type { CheckboxGroupProps } from '../../components/checkbox/types';
import { useComponentConfig } from '../config-provider/context';

const CheckboxGroup = (props: CheckboxGroupProps) => {
  const config = useComponentConfig('checkbox');

  const mergedProps = {
    ...config,
    ...props,
    // `checkbox.className` targets a single checkbox; style this one through `classNames.groupRoot`.
    // `checkbox.className` 面向单个复选框，这里请用 `classNames.groupRoot` 配置
    className: props.className
  };

  return <CheckboxGroupUI {...mergedProps} />;
};

CheckboxGroup.displayName = 'CheckboxGroup';

export default CheckboxGroup;
