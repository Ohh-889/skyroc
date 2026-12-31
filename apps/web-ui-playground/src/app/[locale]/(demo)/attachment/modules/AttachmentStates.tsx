'use client';

import { Attachment, Spinner } from '@skyroc/web-ui';
import { Check, CircleAlert, Clock, FileSearch } from 'lucide-react';

const AttachmentStates = () => {
  return (
    <div className="flex flex-wrap gap-3">
      <Attachment
        description="等待上传"
        media={<Clock />}
        state="idle"
        title="draft.pdf"
      />
      <Attachment
        description="上传中 · 64%"
        media={<Spinner aria-hidden />}
        state="uploading"
        title="design.zip"
      />
      <Attachment
        description="正在解析文档"
        media={<FileSearch />}
        state="processing"
        title="research.pdf"
      />
      <Attachment
        description="上传失败，文件超过 10 MB"
        media={<CircleAlert />}
        state="error"
        title="budget.xlsx"
      />
      <Attachment
        description="已上传 · 1.8 MB"
        media={<Check className="text-success" />}
        state="done"
        title="report.pdf"
      />
    </div>
  );
};

export default AttachmentStates;
