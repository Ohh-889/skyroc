'use client';

import {
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentRoot,
  AttachmentTitle,
  AttachmentTrigger,
  Dialog
} from '@skyroc/web-ui';
import { Download, FileText } from 'lucide-react';

const NOTES = '设计评审记录\n\n1. 缩略图统一使用方形裁切。\n2. 文件名过长时显示省略号。\n3. 上传失败时显示具体原因。';

const AttachmentTriggerDemo = () => {
  return (
    <AttachmentRoot>
      <AttachmentMedia>
        <FileText />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>notes.txt</AttachmentTitle>
        <AttachmentDescription>点击预览</AttachmentDescription>
      </AttachmentContent>
      <Dialog
        closeProps={{ 'aria-label': '关闭预览' }}
        description="文本预览"
        footer={null}
        title="notes.txt"
        trigger={<AttachmentTrigger aria-label="预览 notes.txt" />}
      >
        <pre className="bg-muted rounded-md p-4 text-sm leading-relaxed whitespace-pre-wrap">{NOTES}</pre>
      </Dialog>
      <AttachmentActions>
        <AttachmentAction
          asChild
          aria-label="下载 notes.txt"
        >
          <a
            download="notes.txt"
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(NOTES)}`}
          >
            <Download />
          </a>
        </AttachmentAction>
      </AttachmentActions>
    </AttachmentRoot>
  );
};

export default AttachmentTriggerDemo;
