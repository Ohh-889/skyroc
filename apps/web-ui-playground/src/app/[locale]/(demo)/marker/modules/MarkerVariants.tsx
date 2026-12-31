'use client';

import { Marker } from '@skyroc/web-ui';

const MarkerVariants = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-5">
      <Marker>default · 行内提示</Marker>
      <Marker variant="border">border · 带底边的行</Marker>
      <Marker variant="separator">separator · 分隔线</Marker>
    </div>
  );
};

export default MarkerVariants;
