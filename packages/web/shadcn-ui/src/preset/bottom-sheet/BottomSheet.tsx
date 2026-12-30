'use client';

import type { ComponentRef, RefAttributes } from 'react';
import type { Content } from 'vaul';
import BottomSheetUI from '../../components/bottom-sheet/BottomSheetUI';
import type { BottomSheetProps } from '../../components/bottom-sheet/types';
import { useComponentConfig } from '../config-provider/context';

const BottomSheet = (props: BottomSheetProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const config = useComponentConfig('bottomSheet');

  const mergedProps = {
    ...config,
    ...props
  };

  return <BottomSheetUI {...mergedProps} />;
};

BottomSheet.displayName = 'BottomSheet';

export default BottomSheet;
