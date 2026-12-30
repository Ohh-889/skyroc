'use client';

import { forwardRef } from 'react';
import BubbleGroupUI from '../../components/bubble/BubbleGroup';
import type { BubbleGroupProps } from '../../components/bubble/types';
import { useComponentConfig } from '../config-provider/context';

const BubbleGroup = forwardRef<HTMLDivElement, BubbleGroupProps>((props, ref) => {
  const { items, ...rest } = props;

  const config = useComponentConfig('bubble');

  // 底层循环渲染的是不读取全局配置的 BubbleUI，这里逐项合并
  const mergedItems = items?.map(item => ({ ...config, ...item }));

  return (
    <BubbleGroupUI
      {...rest}
      items={mergedItems}
      ref={ref}
    />
  );
});

BubbleGroup.displayName = 'BubbleGroup';

export default BubbleGroup;
