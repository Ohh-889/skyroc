'use client';

import { Bubble, ButtonIcon, Popover } from '@skyroc/web-ui';
import { Info } from 'lucide-react';

const BubblePopover = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 pb-5">
      <Bubble align="end">把原型文件也发给大家吧。</Bubble>
      <Bubble
        variant="destructive"
        reactions={
          <Popover
            aria-label="发送失败详情"
            className="w-64"
            description="原型文件为 18 MB，单个附件不能超过 10 MB。"
            title="附件过大"
            trigger={
              <ButtonIcon
                aria-label="查看错误详情"
                color="destructive"
                shape="circle"
                size="xs"
              >
                <Info className="size-4" />
              </ButtonIcon>
            }
          >
            请压缩文件或改用分享链接。
          </Popover>
        }
      >
        原型文件发送失败。
      </Bubble>
    </div>
  );
};

export default BubblePopover;
