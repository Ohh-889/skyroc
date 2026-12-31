'use client';

import { Bubble } from '@skyroc/web-ui';

const BubbleAlignment = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <Bubble
        align="start"
        variant="muted"
      >
        我发了一版新的首页，你能帮我看看窄屏下的消息换行吗？
      </Bubble>
      <Bubble align="end">可以，我用手机看一下。</Bubble>
    </div>
  );
};

export default BubbleAlignment;
