'use client';

import { Bubble } from '@skyroc/web-ui';

const BubbleRichContent = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <Bubble
        align="end"
        variant="muted"
      >
        如何验证消息气泡？
      </Bubble>
      <Bubble variant="ghost">
        <p>
          在组件包目录运行 <code className="bg-muted rounded px-1">pnpm test bubble</code>，再检查以下两项。
        </p>
        <ul className="mt-2 list-disc ps-5">
          <li>
            <strong>窄屏</strong>下的长消息能否自动换行。
          </li>
          <li>
            能否用 <kbd>Tab</kbd> 聚焦快捷回复按钮。
          </li>
        </ul>
      </Bubble>
    </div>
  );
};

export default BubbleRichContent;
