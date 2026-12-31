'use client';

import { Bubble } from '@skyroc/web-ui';

const BubbleVariants = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-3">
      <Bubble>default · 已发送邀请</Bubble>
      <Bubble variant="secondary">secondary · 等待确认</Bubble>
      <Bubble variant="muted">muted · 昨天 16:30</Bubble>
      <Bubble variant="tinted">tinted · 两人已接受</Bubble>
      <Bubble variant="outline">outline · 查看参会名单</Bubble>
      <Bubble variant="destructive">destructive · 邀请发送失败</Bubble>
      <Bubble variant="ghost">ghost · 会议纪要将自动保存到项目文档。</Bubble>
    </div>
  );
};

export default BubbleVariants;
