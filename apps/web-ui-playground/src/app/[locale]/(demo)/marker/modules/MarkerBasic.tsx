'use client';

import { Marker, Spinner } from '@skyroc/web-ui';
import { GitBranch, Search } from 'lucide-react';

const MarkerBasic = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-5">
      <Marker icon={<GitBranch />}>已切换到新分支</Marker>
      <Marker icon={<Search />}>已浏览 4 个文件</Marker>
      <Marker variant="separator">对话已压缩</Marker>
      <Marker
        contentProps={{ className: 'motion-safe:animate-pulse' }}
        icon={<Spinner />}
        role="status"
      >
        正在思考…
      </Marker>
    </div>
  );
};

export default MarkerBasic;
