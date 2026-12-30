'use client';

import { forwardRef } from 'react';
import AttachmentGroupUI from '../../components/attachment/AttachmentGroup';
import type { AttachmentGroupProps } from '../../components/attachment/types';
import { useComponentConfig } from '../config-provider/context';

const AttachmentGroup = forwardRef<HTMLDivElement, AttachmentGroupProps>((props, ref) => {
  const { items, ...rest } = props;

  const config = useComponentConfig('attachment');

  // The base group renders AttachmentUI, which does not read the global config, so merge it into each item here.
  // 底层循环渲染的是不读取全局配置的 AttachmentUI，这里逐项合并
  const mergedItems = items?.map(item => ({ ...config, ...item }));

  return (
    <AttachmentGroupUI
      {...rest}
      items={mergedItems}
      ref={ref}
    />
  );
});

AttachmentGroup.displayName = 'AttachmentGroup';

export default AttachmentGroup;
