'use client';

import { Empty, MessageScroller, Segment } from '@skyroc/web-ui';
import type { SegmentProps } from '@skyroc/web-ui';
import { MessageCircleDashed } from 'lucide-react';
import { useState } from 'react';
import { SCROLL_SCRIPT } from './chat-script';
import ChatComposer from './ChatComposer';
import ChatRow from './ChatRow';
import DemoPanel from './DemoPanel';
import { useScriptedChat } from './use-scripted-chat';

// Only opacity and transform: animating the height would disturb the scroll position.
// 只用透明度和 transform，改变高度会干扰滚动定位
const ANIMATIONS: Record<string, string> = {
  fade: 'animate-in fade-in duration-300 motion-reduce:animate-none',
  pop: 'animate-in fade-in zoom-in-90 slide-in-from-bottom-2 origin-bottom-right duration-300 motion-reduce:animate-none',
  'slide-side': 'animate-in fade-in slide-in-from-right-8 duration-300 motion-reduce:animate-none',
  'slide-up': 'animate-in fade-in slide-in-from-bottom-6 duration-300 motion-reduce:animate-none'
};

const PRESETS: SegmentProps['items'] = [
  { label: '淡入', value: 'fade' },
  { label: '上滑', value: 'slide-up' },
  { label: '侧滑', value: 'slide-side' },
  { label: '弹出', value: 'pop' }
];

const MessageScrollerAnimation = () => {
  const [preset, setPreset] = useState('slide-up');

  const { isBusy, messages, next, reset, send } = useScriptedChat(SCROLL_SCRIPT);

  return (
    <DemoPanel
      description="选择用户消息的入场动画，再发送消息。"
      resetDisabled={isBusy || messages.length === 0}
      footer={
        <ChatComposer
          isBusy={isBusy}
          text={next?.text}
          onSend={send}
        >
          <Segment
            aria-label="入场动画"
            items={PRESETS}
            size="sm"
            value={preset}
            onValueChange={setPreset}
          />
        </ChatComposer>
      }
      onReset={reset}
    >
      {messages.length === 0 ? (
        <Empty
          className="h-full"
          description="点击发送按钮，查看第一条消息的动画"
          media={<MessageCircleDashed />}
          mediaVariant="icon"
          title="还没有消息"
        />
      ) : (
        <MessageScroller
          buttonProps={{ 'aria-label': '回到最新消息' }}
          contentProps={{ 'aria-busy': isBusy }}
          viewportProps={{ 'aria-label': '带动画的对话' }}
        >
          {messages.map(message => (
            <ChatRow
              className={message.role === 'user' ? ANIMATIONS[preset] : undefined}
              key={message.id}
              message={message}
            />
          ))}
        </MessageScroller>
      )}
    </DemoPanel>
  );
};

export default MessageScrollerAnimation;
