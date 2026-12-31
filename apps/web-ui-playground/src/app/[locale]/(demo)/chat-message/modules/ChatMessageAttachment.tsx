'use client';

import { Attachment, Bubble, ChatMessage } from '@skyroc/web-ui';
import { Download, FileText } from 'lucide-react';
import Image from 'next/image';

const ChatMessageAttachment = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <ChatMessage align="end">
        <Attachment
          mediaVariant="image"
          orientation="vertical"
          media={
            <Image
              alt="共享办公区"
              height={102}
              src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&auto=format&fit=crop&q=80"
              width={102}
            />
          }
        />
        <Bubble>图片发你了，能加到 PDF 里当封面吗？</Bubble>
      </ChatMessage>
      <ChatMessage>
        <Bubble variant="muted">加好了，这是带封面的 PDF。</Bubble>
        <Attachment
          actions={[{ 'aria-label': '下载 sales-dashboard.pdf', children: <Download /> }]}
          description="PDF · 2.4 MB"
          media={<FileText />}
          title="sales-dashboard.pdf"
        />
      </ChatMessage>
      <ChatMessage align="end">
        <Bubble>谢谢，看起来不错。</Bubble>
      </ChatMessage>
    </div>
  );
};

export default ChatMessageAttachment;
