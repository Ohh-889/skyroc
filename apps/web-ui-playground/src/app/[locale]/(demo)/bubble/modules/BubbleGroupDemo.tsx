'use client';

import { Bubble, BubbleGroup } from '@skyroc/web-ui';
import type { BubbleProps } from '@skyroc/web-ui';

const MESSAGES: BubbleProps[] = [
  { align: 'end', children: '先看移动端。', key: 'mobile' },
  { align: 'end', children: '再过一遍键盘操作。', key: 'keyboard' },
  { align: 'end', children: '最后留十分钟讨论。', key: 'discussion' }
];

const BubbleGroupDemo = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <Bubble variant="muted">评审议程怎么排？</Bubble>
      <BubbleGroup
        aria-label="评审议程"
        id="bubble-agenda"
        items={MESSAGES}
        role="group"
      />
      <Bubble variant="muted">好，我来记讨论结果。</Bubble>
    </div>
  );
};

export default BubbleGroupDemo;
