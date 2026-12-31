'use client';

import { Bubble, BubbleGroup } from '@skyroc/web-ui';

const BubbleBasic = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-5">
      <Bubble align="end">明天的设计评审几点开始？</Bubble>
      <BubbleGroup>
        <Bubble variant="muted">上午十点，还是在三楼会议室。</Bubble>
        <Bubble
          reactions={<span>👍</span>}
          reactionsProps={{ 'aria-label': '收到一个赞', role: 'img' }}
          variant="muted"
        >
          我把新版原型也放进邀请里了。
        </Bubble>
      </BubbleGroup>
      <Bubble align="end">收到，明天见！</Bubble>
    </div>
  );
};

export default BubbleBasic;
