'use client';

import ResizablePanelGroupUI from '../../components/resizable/ResizablePanelGroup';
import type { ResizablePanelGroupProps } from '../../components/resizable/types';
import { useComponentConfig } from '../config-provider/context';

const ResizablePanelGroup = (props: ResizablePanelGroupProps) => {
  const config = useComponentConfig('resizable');

  const mergedProps = {
    ...props,
    size: props.size ?? config?.size
  };

  return <ResizablePanelGroupUI {...mergedProps} />;
};

ResizablePanelGroup.displayName = 'ResizablePanelGroup';

export default ResizablePanelGroup;
