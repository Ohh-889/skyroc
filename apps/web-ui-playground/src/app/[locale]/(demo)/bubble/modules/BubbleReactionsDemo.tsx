'use client';

import { Bubble, BubbleContent, BubbleReactions, BubbleRoot, Button } from '@skyroc/web-ui';
import { ThumbsUp } from 'lucide-react';
import { useState } from 'react';

const BubbleReactionsDemo = () => {
  const [liked, setLiked] = useState(false);

  return (
    <div className="mx-auto flex max-w-md flex-col gap-9 py-5">
      <Bubble
        align="end"
        reactions={
          <>
            <span>🎉</span>
            <span>👏</span>
            <span>+2</span>
          </>
        }
        reactionsProps={{ align: 'start', 'aria-label': '庆祝、鼓掌和其他两条回应', role: 'img', side: 'top' }}
      >
        新版首页上线了！
      </Bubble>
      <BubbleRoot variant="muted">
        <BubbleContent>手机上也试过了，图片加载快了很多。</BubbleContent>
        <BubbleReactions>
          <Button
            aria-label="点赞"
            aria-pressed={liked}
            leading={<ThumbsUp className="size-3.5" />}
            shape="rounded"
            size="xs"
            variant={liked ? 'solid' : 'ghost'}
            onClick={() => setLiked(value => !value)}
          >
            {liked ? 4 : 3}
          </Button>
        </BubbleReactions>
      </BubbleRoot>
    </div>
  );
};

export default BubbleReactionsDemo;
