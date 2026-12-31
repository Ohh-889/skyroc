'use client';

import { Bubble, Button, CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from '@skyroc/web-ui';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

const BubbleCollapsible = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <Bubble align="end">这次评审有哪些结论？</Bubble>
      <Bubble variant="muted">
        <CollapsibleRoot
          open={open}
          onOpenChange={setOpen}
        >
          <p>移动端的长消息已经可以正常换行。键盘操作还有两处需要调整。</p>
          <CollapsibleContent>
            <ol className="mt-2 list-decimal ps-5">
              <li>提高深色模式下焦点边框的对比度。</li>
              <li>关闭错误详情后，把焦点移回原来的按钮。</li>
            </ol>
          </CollapsibleContent>
          <CollapsibleTrigger asChild>
            <Button
              className="px-0"
              size="sm"
              trailing={<ChevronDown className={open ? 'size-4 rotate-180' : 'size-4'} />}
              variant="link"
            >
              {open ? '收起' : '展开全文'}
            </Button>
          </CollapsibleTrigger>
        </CollapsibleRoot>
      </Bubble>
    </div>
  );
};

export default BubbleCollapsible;
