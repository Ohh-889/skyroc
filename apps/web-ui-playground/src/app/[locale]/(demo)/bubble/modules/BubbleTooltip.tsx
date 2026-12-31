'use client';

import { Bubble, ButtonIcon, Tooltip } from '@skyroc/web-ui';
import { CheckCheck } from 'lucide-react';

const BubbleTooltip = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 pb-5">
      <Bubble variant="secondary">能发我一份会议纪要吗？</Bubble>
      <Bubble
        align="end"
        reactions={
          <Tooltip content="今天 16:32 已读">
            <ButtonIcon
              aria-label="查看已读时间"
              shape="circle"
              size="xs"
            >
              <CheckCheck className="size-4" />
            </ButtonIcon>
          </Tooltip>
        }
      >
        已经发到你的邮箱了。
      </Bubble>
    </div>
  );
};

export default BubbleTooltip;
