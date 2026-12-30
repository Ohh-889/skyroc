'use client';

import ResizableHandleUI from '../../components/resizable/ResizableHandle';
import type { ResizableHandleProps } from '../../components/resizable/types';
import { useComponentConfig } from '../config-provider/context';

const ResizableHandle = (props: ResizableHandleProps) => {
  const config = useComponentConfig('resizable');

  const mergedProps = {
    ...props,
    // Picked by name: the separator passes unknown props such as `dir` on to the DOM.
    // 逐项读取：分隔条会把 `dir` 等未知属性透传到 DOM
    classNames: props.classNames ?? config?.classNames,
    size: props.size ?? config?.size,
    withHandle: props.withHandle ?? config?.withHandle
  };

  return <ResizableHandleUI {...mergedProps} />;
};

ResizableHandle.displayName = 'ResizableHandle';

export default ResizableHandle;
