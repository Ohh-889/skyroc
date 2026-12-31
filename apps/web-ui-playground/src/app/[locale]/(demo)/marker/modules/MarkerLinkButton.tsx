'use client';

import { MarkerContent, MarkerIcon, MarkerRoot } from '@skyroc/web-ui';
import { GitBranch, RotateCcw } from 'lucide-react';
import { useState } from 'react';

const MarkerLinkButton = () => {
  const [reverted, setReverted] = useState(false);

  return (
    <div className="mx-auto flex max-w-md flex-col gap-5">
      <MarkerRoot asChild>
        <a href="#marker-pull-request">
          <MarkerIcon>
            <GitBranch />
          </MarkerIcon>
          <MarkerContent>查看合并请求</MarkerContent>
        </a>
      </MarkerRoot>
      <MarkerRoot asChild>
        <button
          type="button"
          onClick={() => setReverted(value => !value)}
        >
          <MarkerIcon>
            <RotateCcw />
          </MarkerIcon>
          <MarkerContent>{reverted ? '恢复这次修改' : '撤销这次修改'}</MarkerContent>
        </button>
      </MarkerRoot>
    </div>
  );
};

export default MarkerLinkButton;
